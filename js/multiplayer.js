// Christmas Dash multiplayer — WebRTC room using netplayjs MatchmakingClient.
// Ports PR #10's socket.io model (position broadcast) to WebRTC peer-to-peer.
//
// Host:   collects peers until Enter pressed, then relays all positions.
// Client: sends own position to host every frame, receives all positions.
//
// Exposes window.Multiplayer object consumed by game-christmas.js.

(function () {
  'use strict';

  // Deterministic funny name from peer ID
  var ADJECTIVES = ['Fuzzy','Jolly','Sprinting','Frozen','Sparkly','Sleepy','Zesty',
    'Wobbly','Grumpy','Bouncy','Sneaky','Dizzy','Chunky','Wiggly'];
  var NOUNS = ['Mango','Walrus','Narwhal','Avocado','Penguin','Flamingo','Llama',
    'Capybara','Platypus','Axolotl','Porcupine','Salamander','Blobfish'];

  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return h;
  }

  function nameFromId(id) {
    var h = fnv1a(id);
    var adj = ADJECTIVES[(h >>> 16) % ADJECTIVES.length];
    var noun = NOUNS[(h & 0xffff) % NOUNS.length];
    return adj + ' ' + noun;
  }

  // HSL color from player index (0–49)
  function colorFromIndex(idx) {
    return 'hsl(' + ((idx * 360) / 50) + ',85%,55%)';
  }

  // ── State ──────────────────────────────────────────────────────────────────
  var mp = {
    myId: null,       // our peer ID string
    myIndex: 0,       // assigned player index (0 = host)
    isHost: false,
    name: 'Player',
    color: '#ff0000',
    otherPlayers: {}, // id → { pos, name, color, index }
    ready: false,     // true once room is started (host pressed Enter)
    onReady: null,    // callback(playerCount) when game should start
  };

  // ── Overlay ────────────────────────────────────────────────────────────────
  var overlay = document.getElementById('mp-overlay');
  function setOverlay(html) {
    if (overlay) { overlay.innerHTML = html; overlay.style.display = 'flex'; }
  }
  function hideOverlay() {
    if (overlay) overlay.style.display = 'none';
  }

  // ── NetplayRoom glue ───────────────────────────────────────────────────────
  // NetplayRoom.MatchmakingClient is exposed by netplay-bundle.js
  var MC = window.NetplayRoom && window.NetplayRoom.MatchmakingClient;
  if (!MC) {
    console.error('netplay-bundle.js not loaded before multiplayer.js');
    return;
  }

  var mm = new MC();

  mm.onRegistered.on(function (clientId) {
    mp.myId = clientId;
    mp.name = nameFromId(clientId);

    var room = new URLSearchParams(window.location.hash.slice(1)).get('room');
    if (room) {
      runClient(room);
    } else {
      runHost();
    }
  });

  // ── HOST ──────────────────────────────────────────────────────────────────
  function runHost() {
    mp.isHost = true;
    mp.myIndex = 0;
    mp.color = colorFromIndex(0);

    var base = window.location.href.split('#')[0];
    var joinURL = base + '#room=' + mp.myId;

    // peers: id → { conn, index }
    var peers = {};
    var nextIndex = 1;

    function renderLobby() {
      var n = Object.keys(peers).length + 1;
      setOverlay(
        '<div style="font-size:22px;color:#FFD700;font-weight:bold">🎄 CHRISTMAS DASH</div>' +
        '<div style="font-size:13px;color:#88ccff">Share this link:</div>' +
        '<div style="font-size:11px;background:#1a2a3a;padding:8px 14px;border-radius:6px;' +
        'word-break:break-all;max-width:600px">' + joinURL + '</div>' +
        '<div style="font-size:14px;color:#aaa">' + n + ' player' + (n !== 1 ? 's' : '') + ' in lobby</div>' +
        '<div style="font-size:13px;color:#88ff88;margin-top:8px">Press <b>Enter</b> to start!</div>'
      );
    }
    renderLobby();

    mm.onConnection.on(function (conn) {
      var peerId = conn.peerID;
      var idx = nextIndex++;

      conn.on('open', function () {
        peers[peerId] = { conn: conn, index: idx };
        // Send this client its index + name
        conn.send({ type: 'welcome', yourIndex: idx, yourName: nameFromId(peerId) });
        renderLobby();
      });

      conn.on('data', function (data) {
        if (data.type === 'pos' && peers[peerId]) {
          if (!mp.otherPlayers[peerId]) {
            mp.otherPlayers[peerId] = { pos: data.pos, name: nameFromId(peerId),
              color: colorFromIndex(idx), index: idx };
          } else {
            mp.otherPlayers[peerId].pos = data.pos;
          }
          // Relay to ALL peers (self-filter on client side)
          var msg = { type: 'moved', id: peerId, pos: data.pos, index: idx };
          for (var pid in peers) {
            peers[pid].conn.send(msg);
          }
        }
        if (data.type === 'finish' && peers[peerId]) {
          if (window._recordFinish) window._recordFinish(peerId);
        }
        if (data.type === 'died' && peers[peerId]) {
          if (window._recordDied) window._recordDied(peerId);
        }
      });

      conn.onClose.on(function () {
        delete peers[peerId];
        delete mp.otherPlayers[peerId];
        renderLobby();
        // Notify remaining peers
        var msg = { type: 'left', id: peerId };
        for (var pid in peers) peers[pid].conn.send(msg);
      });
    });

    // startRace() is called by game-christmas.js when host presses Enter in LOBBY.
    // On first race it's called automatically by the Enter handler registered there.
    mp.startRace = function () {
      if (mp.ready) return; // first race only sets ready once
      var allIds = Object.keys(peers);
      var totalPlayers = allIds.length + 1;
      hideOverlay();
      for (var pid in peers) {
        peers[pid].conn.send({ type: 'start', totalPlayers: totalPlayers });
      }
      mp.ready = true;
      mp.totalPlayers = totalPlayers;
      if (mp.onReady) mp.onReady(totalPlayers);
    };

    // Store peers ref so sendPos / broadcastRaceState can use it
    mp._peers = peers;
  }

  // ── CLIENT ────────────────────────────────────────────────────────────────
  function runClient(roomId) {
    mp.isHost = false;
    setOverlay('<div style="font-size:18px;color:#88ccff">Connecting to room…</div>');

    var conn = mm.connectPeer(roomId);

    conn.on('open', function () {
      setOverlay('<div style="font-size:18px;color:#88ccff">Waiting for host to start…</div>');
    });

    conn.on('data', function (data) {
      if (data.type === 'welcome') {
        mp.myIndex = data.yourIndex;
        mp.name = data.yourName || nameFromId(mp.myId);
        mp.color = colorFromIndex(mp.myIndex);
      }
      if (data.type === 'start') {
        hideOverlay();
        mp.ready = true;
        mp.totalPlayers = data.totalPlayers;
        if (mp.onReady) mp.onReady(data.totalPlayers);
      }
      if (data.type === 'race') {
        if (window._applyRaceState) window._applyRaceState(data.state);
      }
      if (data.type === 'moved') {
        if (data.id === mp.myId) return; // don't render ourselves
        if (!mp.otherPlayers[data.id]) {
          mp.otherPlayers[data.id] = { pos: data.pos, name: nameFromId(data.id),
            color: colorFromIndex(data.index), index: data.index };
        } else {
          mp.otherPlayers[data.id].pos = data.pos;
        }
      }
      if (data.type === 'left') {
        delete mp.otherPlayers[data.id];
      }
    });

    conn.onClose.on(function () {
      setOverlay('<div style="font-size:18px;color:#ff4444">Disconnected from host.</div>');
    });

    // Store conn so game-christmas.js can send position
    mp._clientConn = conn;
  }

  // ── Public API ────────────────────────────────────────────────────────────
  // Called by game-christmas.js every frame with the local player position
  mp.sendPos = function (pos) {
    if (!mp.ready || !pos) return;
    if (mp.isHost) {
      var msg = { type: 'moved', id: mp.myId, pos: pos, index: 0 };
      var peers = mp._peers;
      for (var pid in peers) {
        peers[pid].conn.send(msg);
      }
    } else if (mp._clientConn) {
      mp._clientConn.send({ type: 'pos', pos: pos });
    }
  };

  // Host broadcasts race state to all clients (throttled to ~10hz)
  var _raceThrottle = 0;
  mp.broadcastRaceState = function (raceState) {
    if (!mp.ready || !mp.isHost) return;
    _raceThrottle++;
    if (_raceThrottle % 2 !== 0) return; // every other frame ≈ 30fps
    var peers = mp._peers;
    var msg = { type: 'race', state: raceState };
    for (var pid in peers) {
      peers[pid].conn.send(msg);
    }
  };

  // Client notifies host it crossed the finish line
  mp.sendFinish = function () {
    if (mp.isHost) return; // host handles locally
    if (mp._clientConn) {
      mp._clientConn.send({ type: 'finish' });
    }
  };

  // Client notifies host it died
  mp.sendDied = function () {
    if (mp.isHost) return; // host handles locally
    if (mp._clientConn) {
      mp._clientConn.send({ type: 'died' });
    }
  };

  window.Multiplayer = mp;
})();

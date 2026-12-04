// Christmas Dash — race phase machine + multiplayer overlay
// Patches the original mario game.js to add:
//   - Countdown before each race (3-2-1-GO, no movement)
//   - Finish line detection (flagpole → record finish order)
//   - 4-level cup progression (11 → 11tunnel → 12 → 12tunnel)
//   - Scoring (10/7/5/3/1, DNF=1, cumulative cup points)
//   - Results screen + Cup winner screen
//   - HUD (race position strip)
//   - Snowflake particles
//   - Other-player elf rendering + nametags

(function () {
  'use strict';

  // ── Cup config ─────────────────────────────────────────────────────────────
  var CUP_LEVELS = [
    { name: '1-1 Overworld',   loader: function() { return Mario.oneone(); } },
    { name: '1-2 Underground', loader: function() { return Mario.oneonetunnel(); } },
    { name: '1-3 Overworld',   loader: function() { return Mario.onetwo(); } },
    { name: '2-1 Overworld',   loader: function() { return Mario.onetwotunnel(); } },
  ];
  var POINTS_TABLE = [10, 7, 5, 3]; // 1st–4th; 5th+ = 1; DNF = 1

  function awardPoints(pos) { // pos is 0-indexed finish position
    return POINTS_TABLE[pos] !== undefined ? POINTS_TABLE[pos] : 1;
  }

  // ── Race state (host-authoritative, broadcast to clients) ──────────────────
  var race = {
    phase: 'LOBBY',      // LOBBY | COUNTDOWN | RACING | RESULTS | CUP_END
    levelIndex: 0,
    countdownTick: 0,    // counts up to 120 (4s @ 30fps)
    resultsTick: 0,      // counts up to 180 (6s)
    finishOrder: [],     // [{ id, name, color }] in order of crossing
    dnfIds: [],
    diedIds: [],         // synced to clients so results screen shows correct 0pt entries
    cumulativePoints: {}, // id → total cup points
    racePoints: {},       // id → points earned this race
    totalPlayers: 1,
  };

  // ── Snowflakes (render-only, not synced) ───────────────────────────────────
  var snowflakes = [];
  for (var si = 0; si < 60; si++) {
    snowflakes.push({
      x: Math.random() * 256,
      y: Math.random() * 240,
      r: Math.random() * 1.5 + 0.5,
      s: Math.random() * 0.4 + 0.3,
      d: Math.random() * 0.5 - 0.25,
    });
  }
  function updateSnowflakes() {
    for (var i = 0; i < snowflakes.length; i++) {
      var f = snowflakes[i];
      f.y += f.s;
      f.x += f.d;
      if (f.y > 240) { f.y = -2; f.x = Math.random() * 256; }
    }
  }
  function drawSnowflakes() {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (var i = 0; i < snowflakes.length; i++) {
      var f = snowflakes[i];
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── Hook: runs after original init() ──────────────────────────────────────
  // Poll until window.level exists (set by Mario.oneone() inside init()),
  // then apply patches. This is more robust than the resources.onReady callback
  // chain, which can fire before game-christmas.js has loaded.
  var _patchApplied = false;
  function tryApplyPatches() {
    if (_patchApplied) return;
    if (!window.level || !window.update || !window.render) {
      requestAnimationFrame(tryApplyPatches);
      return;
    }
    _patchApplied = true;
    applyPatches();
  }
  requestAnimationFrame(tryApplyPatches);

  // Keep _christmasAfterInit for compatibility in case prepatch fires it
  window._christmasAfterInit = function afterInit() {
    if (!_patchApplied) {
      _patchApplied = true;
      applyPatches();
    }
  };

  function applyPatches() {
    // Intercept level.loader so WE control cup progression
    interceptLevelLoader();

    // Host: Enter during LOBBY starts countdown; Enter during RESULTS skips to next level.
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      if (!window.Multiplayer || !window.Multiplayer.isHost) return;
      if (race.phase === 'LOBBY') {
        var mp = window.Multiplayer;
        var peers = mp._peers || {};
        var totalPlayers = Object.keys(peers).length + 1;
        var overlay = document.getElementById('mp-overlay');
        if (overlay) overlay.style.display = 'none';
        for (var pid in peers) {
          peers[pid].conn.send({ type: 'start', totalPlayers: totalPlayers });
        }
        if (!mp.ready) {
          mp.ready = true;
          mp.totalPlayers = totalPlayers;
          if (mp.onReady) mp.onReady(totalPlayers);
        } else {
          mp.totalPlayers = totalPlayers;
        }
        race.totalPlayers = totalPlayers;
        setPhase('COUNTDOWN');
      } else if (race.phase === 'RESULTS') {
        nextLevelOrEnd();
      }
    });

    // Patch update: countdown logic + position sending + snowflakes
    var _origUpdate = window.update;
    window.update = function (dt) {
      // Block player movement during COUNTDOWN or LOBBY
      if (race.phase === 'COUNTDOWN' || race.phase === 'LOBBY' ||
          race.phase === 'RESULTS' || race.phase === 'CUP_END') {
        player.noInput = true;
      } else {
        player.noInput = false;
      }

      _origUpdate.apply(this, arguments);

      // Advance countdown
      if (race.phase === 'COUNTDOWN') {
        race.countdownTick++;
        if (race.countdownTick >= 120) {
          setPhase('RACING');
        }
      }

      // Advance results screen (host only — clients follow via race state broadcast)
      if (race.phase === 'RESULTS' && window.Multiplayer && window.Multiplayer.isHost) {
        race.resultsTick++;
      }

      updateSnowflakes();

      // Send our position
      if (window.Multiplayer && player) {
        window.Multiplayer.sendPos(player.pos.slice());
      }

      // Host drives phase changes
      if (window.Multiplayer && window.Multiplayer.isHost) {
        window.Multiplayer.broadcastRaceState(race);
      }
    };

    // Patch render: other players + HUD + overlays + snowflakes
    var _origRender = window.render;
    window.render = function () {
      _origRender.apply(this, arguments);

      drawSnowflakes();

      // Draw other players
      if (window.Multiplayer) {
        var mp = window.Multiplayer;
        for (var id in mp.otherPlayers) {
          var op = mp.otherPlayers[id];
          if (op && op.pos) renderOtherPlayer(op);
        }
        // Local player nametag
        if (mp.myId && player) {
          drawNametag(mp.name, mp.color, player.pos[0] - vX + 8, player.pos[1] - vY, true);
        }
      }

      // HUD
      if (race.phase === 'RACING' || race.phase === 'RESULTS' || race.phase === 'CUP_END') {
        drawHUD();
      }

      // Inter-race LOBBY overlay (races 2-4): host sees "Press Enter", clients wait
      if (race.phase === 'LOBBY' && race.levelIndex > 0) {
        drawLobbyOverlay();
      }

      // Countdown overlay
      if (race.phase === 'COUNTDOWN') {
        drawCountdown();
      }

      // Results overlay
      if (race.phase === 'RESULTS') {
        drawResults();
      }

      // Cup end overlay
      if (race.phase === 'CUP_END') {
        drawCupEnd();
      }
    };

    // Tint local player with our color (non-host players only)
    var _origRenderEntity = window.renderEntity;
    window.renderEntity = function (entity) {
      _origRenderEntity.apply(this, arguments);
      if (entity === player && window.Multiplayer && window.Multiplayer.myIndex > 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = window.Multiplayer.color;
        ctx.fillRect(entity.pos[0] - vX + 1, entity.pos[1] - vY, 14, 16);
        ctx.restore();
      }
    };

    // Hook finish line: intercept player.exit()
    var _origExit = Mario.Player.prototype.exit;
    Mario.Player.prototype.exit = function () {
      _origExit.apply(this, arguments);
      onLocalPlayerFinished();
    };

    // Hook death: intercept player.die()
    var _origDie = Mario.Player.prototype.die;
    Mario.Player.prototype.die = function () {
      _origDie.apply(this, arguments);
      onLocalPlayerDied();
    };
  }

  // Expose race state globally so multiplayer.js can read/set it
  window.race = race;

  // Expose recordFinish / recordDied for multiplayer.js host handler
  window._recordFinish = recordFinish;
  window._recordDied = recordDied;

  // ── Intercept level.loader to control cup progression ─────────────────────
  function interceptLevelLoader() {
    // After the flag/exit sequence, the original code calls level.loader().
    // We replace level.loader with our own function that:
    //   - does nothing (host will drive progression via broadcastRaceState)
    // We need to re-intercept every time a new level loads.
    patchCurrentLevelLoader();
  }

  function patchCurrentLevelLoader() {
    if (!window.level) return;
    window.level.loader = function () {
      // Respawn player in place so the update loop doesn't re-trigger die()
      // (player.js calls level.loader() after death animation completes)
      // Don't call noWalk/noRun/noJump — phase-based noInput handles blocking.
      if (window.level) {
        window.player = new Mario.Player(window.level.playerPos);
      }
    };
  }

  // ── Finish line handling ───────────────────────────────────────────────────
  var localFinished = false;
  var localDied = false;

  function onLocalPlayerFinished() {
    if (localFinished || race.phase !== 'RACING') return;
    localFinished = true;
    if (window.Multiplayer) {
      window.Multiplayer.sendFinish();
    }
    // Host records locally immediately
    if (window.Multiplayer && window.Multiplayer.isHost) {
      recordFinish(window.Multiplayer.myId);
    }
  }

  function onLocalPlayerDied() {
    if (localDied || localFinished || race.phase !== 'RACING') return;
    localDied = true;
    if (window.Multiplayer) {
      window.Multiplayer.sendDied();
    }
    if (window.Multiplayer && window.Multiplayer.isHost) {
      recordDied(window.Multiplayer.myId);
    }
  }

  function recordFinish(id) {
    // Avoid duplicates
    for (var i = 0; i < race.finishOrder.length; i++) {
      if (race.finishOrder[i].id === id) return;
    }
    var mp = window.Multiplayer;
    var name = id === mp.myId ? mp.name : (mp.otherPlayers[id] ? mp.otherPlayers[id].name : id.slice(0,6));
    var color = id === mp.myId ? mp.color : (mp.otherPlayers[id] ? mp.otherPlayers[id].color : '#fff');
    race.finishOrder.push({ id: id, name: name, color: color });

    // Check race end: 50% threshold
    var finished = race.finishOrder.length;
    var threshold = Math.ceil(race.totalPlayers * 0.5);
    if (finished >= threshold) {
      endRace();
    }
  }

  function recordDied(id) {
    if (race.phase !== 'RACING') return;
    // Avoid duplicates or counting already-finished players
    for (var i = 0; i < race.diedIds.length; i++) {
      if (race.diedIds[i] === id) return;
    }
    for (var j = 0; j < race.finishOrder.length; j++) {
      if (race.finishOrder[j].id === id) return;
    }
    race.diedIds.push(id);
    // End race when everyone has either finished or died
    if (race.finishOrder.length + race.diedIds.length >= race.totalPlayers) {
      endRace();
    }
  }

  function endRace() {
    if (race.phase !== 'RACING') return;

    // Assign DNF to remaining players (not finished, not already died)
    var mp = window.Multiplayer;
    var allIds = [mp.myId].concat(Object.keys(mp.otherPlayers));
    for (var i = 0; i < allIds.length; i++) {
      var id = allIds[i];
      var alreadyFinished = false;
      for (var j = 0; j < race.finishOrder.length; j++) {
        if (race.finishOrder[j].id === id) { alreadyFinished = true; break; }
      }
      var alreadyDied = false;
      for (var k = 0; k < race.diedIds.length; k++) {
        if (race.diedIds[k] === id) { alreadyDied = true; break; }
      }
      if (!alreadyFinished && !alreadyDied) race.dnfIds.push(id);
    }

    // Award points: finishers get race points, DNF get 1, died get 0
    race.racePoints = {};
    for (var p = 0; p < race.finishOrder.length; p++) {
      var pid = race.finishOrder[p].id;
      var pts = awardPoints(p);
      race.racePoints[pid] = pts;
      race.cumulativePoints[pid] = (race.cumulativePoints[pid] || 0) + pts;
    }
    for (var d = 0; d < race.dnfIds.length; d++) {
      var did = race.dnfIds[d];
      race.racePoints[did] = 1;
      race.cumulativePoints[did] = (race.cumulativePoints[did] || 0) + 1;
    }
    for (var di = 0; di < race.diedIds.length; di++) {
      var diid = race.diedIds[di];
      race.racePoints[diid] = 0;
      // cumulativePoints unchanged (0 added)
      if (!race.cumulativePoints[diid]) race.cumulativePoints[diid] = 0;
    }

    setPhase('RESULTS');
  }

  function nextLevelOrEnd() {
    if (race.levelIndex >= CUP_LEVELS.length - 1) {
      setPhase('CUP_END');
    } else {
      race.levelIndex++;
      resetRace();
      CUP_LEVELS[race.levelIndex].loader();
      patchCurrentLevelLoader();
      setPhase('LOBBY');
    }
  }

  function resetRace() {
    localFinished = false;
    localDied = false;
    race.finishOrder = [];
    race.dnfIds = [];
    race.diedIds = [];
    race.racePoints = {};
    race.countdownTick = 0;
    race.resultsTick = 0;
  }

  // ── Phase machine ──────────────────────────────────────────────────────────
  function setPhase(phase) {
    race.phase = phase;
    if (phase === 'COUNTDOWN') {
      race.countdownTick = 0;
    }
    if (phase === 'RESULTS') {
      race.resultsTick = 0;
    }
  }

  // ── Multiplayer race state sync ────────────────────────────────────────────
  // The host broadcasts race state every frame; clients apply it.
  // This is added to window.Multiplayer after it's created.
  var raceStateBroadcastThrottle = 0;
  window._applyRaceState = function(remoteRace) {
    // Clients apply phase, finishOrder, cumulativePoints from host
    if (remoteRace.phase !== race.phase) {
      race.phase = remoteRace.phase;
      race.countdownTick = remoteRace.countdownTick || 0;
      race.resultsTick = remoteRace.resultsTick || 0;
      // Load correct level on clients when levelIndex changes
      if (remoteRace.levelIndex !== race.levelIndex) {
        race.levelIndex = remoteRace.levelIndex;
        CUP_LEVELS[race.levelIndex].loader();
        patchCurrentLevelLoader();
      }
      // Always reset per-race local flags when transitioning to COUNTDOWN
      if (remoteRace.phase === 'COUNTDOWN') {
        localFinished = false;
        localDied = false;
      }
    }
    race.phase = remoteRace.phase;
    race.countdownTick = remoteRace.countdownTick || 0;
    race.resultsTick = remoteRace.resultsTick || 0;
    race.finishOrder = remoteRace.finishOrder || [];
    race.dnfIds = remoteRace.dnfIds || [];
    race.diedIds = remoteRace.diedIds || [];
    race.cumulativePoints = remoteRace.cumulativePoints || {};
    race.racePoints = remoteRace.racePoints || {};
    race.totalPlayers = remoteRace.totalPlayers || 1;
    race.levelIndex = remoteRace.levelIndex || 0;
  };

  // ── Draw helpers ───────────────────────────────────────────────────────────
  function renderOtherPlayer(op) {
    var px = op.pos[0] - vX;
    var py = op.pos[1] - vY;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = op.color;
    ctx.fillRect(px + 2, py + 8, 12, 8);
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(px + 3, py + 1, 10, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 1, py - 1, 14, 2);
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(px + 3, py - 5, 10, 5);
    ctx.fillRect(px + 10, py - 8, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 10, py - 9, 4, 2);
    ctx.globalAlpha = 1;
    ctx.restore();
    drawNametag(op.name, op.color, px + 8, py, false);
  }

  function drawNametag(name, color, cx, py, isLocal) {
    ctx.save();
    ctx.font = '5px monospace';
    ctx.textAlign = 'center';
    var w = ctx.measureText(name).width + 4;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(cx - w / 2, py - 10, w, 7);
    ctx.fillStyle = isLocal ? '#ffffff' : color;
    ctx.fillText(name, cx, py - 4);
    ctx.restore();
  }

  function drawCountdown() {
    var tick = race.countdownTick;
    var text, alpha;
    if (tick < 30) { text = '3'; alpha = 1 - (tick % 30) / 30; }
    else if (tick < 60) { text = '2'; alpha = 1 - (tick % 30) / 30; }
    else if (tick < 90) { text = '1'; alpha = 1 - (tick % 30) / 30; }
    else { text = 'GO!'; alpha = 1 - (tick - 90) / 30; }
    alpha = Math.max(0, alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = text === 'GO!' ? '#00ff88' : '#FFD700';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeText(text, 128, 100);
    ctx.fillText(text, 128, 100);
    ctx.restore();
  }

  function drawHUD() {
    var mp = window.Multiplayer;
    if (!mp) return;

    // Build standings: finishOrder first, then remaining by x position
    var finished = race.finishOrder.map(function(f, i) {
      return { id: f.id, name: f.name, color: f.color, pos: i + 1, done: true };
    });

    ctx.save();
    ctx.font = '5px monospace';
    ctx.textAlign = 'left';

    // Level name top-right
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(160, 2, 94, 10);
    ctx.fillStyle = '#FFD700';
    ctx.fillText(CUP_LEVELS[race.levelIndex].name, 162, 10);

    // Race label: Race N/4
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(160, 13, 94, 10);
    ctx.fillStyle = '#88ccff';
    ctx.fillText('Race ' + (race.levelIndex + 1) + '/4', 162, 21);

    ctx.restore();
  }

  function drawLobbyOverlay() {
    var mp = window.Multiplayer;
    var levelName = CUP_LEVELS[race.levelIndex].name;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,20,0.75)';
    ctx.fillRect(44, 90, 168, 60);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 1;
    ctx.strokeRect(44, 90, 168, 60);
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('Race ' + (race.levelIndex + 1) + '/4: ' + levelName, 128, 108);
    ctx.font = '6px monospace';
    if (mp && mp.isHost) {
      ctx.fillStyle = '#88ff88';
      ctx.fillText('Press Enter to start!', 128, 124);
    } else {
      ctx.fillStyle = '#88ccff';
      ctx.fillText('Waiting for host…', 128, 124);
    }
    ctx.restore();
  }

  function drawResults() {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,20,0.82)';
    ctx.fillRect(28, 20, 200, 180);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 1;
    ctx.strokeRect(28, 20, 200, 180);

    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('RACE ' + (race.levelIndex + 1) + ' RESULTS', 128, 36);

    ctx.font = '7px monospace';
    ctx.textAlign = 'left';

    var rows = [];
    for (var i = 0; i < race.finishOrder.length; i++) {
      var f = race.finishOrder[i];
      rows.push({ name: f.name, color: f.color, pts: race.racePoints[f.id] || 0,
                  total: race.cumulativePoints[f.id] || 0, dead: false, pos: i + 1 });
    }
    for (var d = 0; d < race.dnfIds.length; d++) {
      var did = race.dnfIds[d];
      var mp = window.Multiplayer;
      var dname = did === mp.myId ? mp.name : (mp.otherPlayers[did] ? mp.otherPlayers[did].name : '???');
      var dcolor = did === mp.myId ? mp.color : (mp.otherPlayers[did] ? mp.otherPlayers[did].color : '#aaa');
      rows.push({ name: dname, color: dcolor, pts: 1,
                  total: race.cumulativePoints[did] || 0, dead: false, pos: rows.length + 1 });
    }
    for (var di = 0; di < race.diedIds.length; di++) {
      var diid = race.diedIds[di];
      var mp2 = window.Multiplayer;
      var diname = diid === mp2.myId ? mp2.name : (mp2.otherPlayers[diid] ? mp2.otherPlayers[diid].name : '???');
      var dicolor = diid === mp2.myId ? mp2.color : (mp2.otherPlayers[diid] ? mp2.otherPlayers[diid].color : '#aaa');
      rows.push({ name: diname, color: dicolor, pts: 0,
                  total: race.cumulativePoints[diid] || 0, dead: true, pos: rows.length + 1 });
    }

    for (var r = 0; r < rows.length && r < 10; r++) {
      var row = rows[r];
      var y = 52 + r * 14;
      ctx.fillStyle = row.color;
      ctx.fillRect(32, y - 1, 4, 8);
      ctx.fillStyle = row.dead ? '#666' : '#fff';
      ctx.fillText(row.pos + '. ' + row.name + (row.dead ? ' 💀' : ''), 40, y + 6);
      ctx.fillStyle = '#FFD700';
      ctx.textAlign = 'right';
      ctx.fillText('+' + row.pts + ' (' + row.total + ')', 224, y + 6);
      ctx.textAlign = 'left';
    }

    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    if (race.levelIndex < CUP_LEVELS.length - 1) {
      ctx.fillStyle = '#aaa';
      ctx.fillText('Next: ' + CUP_LEVELS[race.levelIndex + 1].name, 128, 184);
    }
    if (window.Multiplayer && window.Multiplayer.isHost) {
      ctx.fillStyle = '#88ff88';
      ctx.fillText('Press Enter to continue', 128, 196);
    } else {
      ctx.fillStyle = '#88ccff';
      ctx.fillText('Waiting for host…', 128, 196);
    }
    ctx.restore();
  }

  function drawCupEnd() {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,20,0.90)';
    ctx.fillRect(14, 10, 228, 220);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 10, 228, 220);

    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('🎄 CUP COMPLETE! 🎄', 128, 30);

    // Sort by cumulative points descending
    var mp = window.Multiplayer;
    var allIds = mp ? [mp.myId].concat(Object.keys(mp.otherPlayers)) : [];
    var standings = allIds.map(function(id) {
      var name = id === mp.myId ? mp.name : (mp.otherPlayers[id] ? mp.otherPlayers[id].name : '???');
      var color = id === mp.myId ? mp.color : (mp.otherPlayers[id] ? mp.otherPlayers[id].color : '#aaa');
      return { name: name, color: color, pts: race.cumulativePoints[id] || 0 };
    });
    standings.sort(function(a, b) { return b.pts - a.pts; });

    var medals = ['🥇', '🥈', '🥉'];
    ctx.font = '8px monospace';
    for (var s = 0; s < standings.length && s < 10; s++) {
      var st = standings[s];
      var y = 50 + s * 18;
      ctx.fillStyle = st.color;
      ctx.fillRect(18, y - 2, 5, 12);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      var medal = medals[s] || (s + 1) + '.';
      ctx.fillText(medal + ' ' + st.name, 28, y + 8);
      ctx.fillStyle = '#FFD700';
      ctx.textAlign = 'right';
      ctx.fillText(st.pts + ' pts', 238, y + 8);
    }

    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#88ccff';
    ctx.fillText('Open a new room for another cup!', 128, 222);
    ctx.restore();
  }

})();

// Christmas Dash — multiplayer overlay for original mario game.js
// Patches update() and render() to add other-player sync + Christmas visuals.
// Loaded AFTER game.js; runs afterInit via window._christmasAfterInit hook
// installed by resources-prepatch.js (which wraps resources.onReady).

(function () {
  'use strict';

  window._christmasAfterInit = function afterInit() {
    // Patch update: send our position to the room every frame
    var _origUpdate = window.update;
    window.update = function (dt) {
      _origUpdate.apply(this, arguments);
      if (window.Multiplayer && player) {
        window.Multiplayer.sendPos(player.pos.slice());
      }
    };

    // Patch render: draw other players after the main render
    var _origRender = window.render;
    window.render = function () {
      _origRender.apply(this, arguments);
      if (!window.Multiplayer) return;
      var mp = window.Multiplayer;
      for (var id in mp.otherPlayers) {
        var op = mp.otherPlayers[id];
        if (!op || !op.pos) continue;
        renderOtherPlayer(op);
      }
      // Draw our own nametag above the local player
      if (player && mp.myId) {
        drawNametag(mp.name, mp.color, player.pos[0] - vX + 8, player.pos[1] - vY, true);
      }
    };

    // Tint local player sprite with our color overlay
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
  };

  // ── Draw a remote player ───────────────────────────────────────────────────
  function renderOtherPlayer(op) {
    var px = op.pos[0] - vX;
    var py = op.pos[1] - vY;

    // Colored elf figure in 16×16 unscaled sprite space
    ctx.save();
    ctx.globalAlpha = 0.9;
    // Body
    ctx.fillStyle = op.color;
    ctx.fillRect(px + 2, py + 8, 12, 8);
    // Head
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(px + 3, py + 1, 10, 8);
    // Santa hat brim
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 1, py - 1, 14, 2);
    // Santa hat body
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(px + 3, py - 5, 10, 5);
    // Santa hat tip
    ctx.fillRect(px + 10, py - 8, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 10, py - 9, 4, 2);
    ctx.globalAlpha = 1;
    ctx.restore();

    drawNametag(op.name, op.color, px + 8, py, false);
  }

  // ── Nametag above player ───────────────────────────────────────────────────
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

})();

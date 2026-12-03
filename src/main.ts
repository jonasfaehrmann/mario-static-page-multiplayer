// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — internal netplayjs import not in public API
import { MatchmakingClient } from "netplayjs/src/matchmaking/client";
import * as netplayjs from "netplayjs";
import { ChristmasRaceGame } from "./game";
import { DefaultInput, DefaultInputReader } from "netplayjs";

// Host-authoritative multiplayer for N players (up to 50).
//
// Host:   collects WebRTC peer connections until Enter is pressed,
//         then runs the game simulation and broadcasts full state each tick.
// Client: sends local input to host every tick, receives and applies state.
//
// Room ID = host's matchmaking client ID, shared via URL hash: ?room=<id>

const TICK_MS = ChristmasRaceGame.timestep; // 33 ms @ 30 fps

// --- Canvas setup -----------------------------------------------------------
const canvas = document.createElement("canvas");
canvas.width  = ChristmasRaceGame.canvasSize.width;
canvas.height = ChristmasRaceGame.canvasSize.height;
Object.assign(canvas.style, {
  position: "absolute", left: "50%", top: "50%",
  transform: "translate(-50%,-50%)",
  imageRendering: "pixelated",
});
document.body.appendChild(canvas);

function resize() {
  const s = Math.min(
    window.innerWidth  / ChristmasRaceGame.canvasSize.width,
    window.innerHeight / ChristmasRaceGame.canvasSize.height,
  );
  canvas.style.width  = `${ChristmasRaceGame.canvasSize.width  * s}px`;
  canvas.style.height = `${ChristmasRaceGame.canvasSize.height * s}px`;
}
resize();
window.addEventListener("resize", resize);

const inputReader = new DefaultInputReader(document.body, canvas, false, {});

// --- Overlay ----------------------------------------------------------------
const overlay = document.createElement("div");
Object.assign(overlay.style, {
  position: "fixed", inset: "0",
  display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  color: "white", fontFamily: "monospace",
  background: "rgba(10,22,40,0.92)", zIndex: "10",
  gap: "12px", textAlign: "center", padding: "20px",
});
document.body.appendChild(overlay);

const setOverlay = (html: string) => { overlay.innerHTML = html; overlay.style.display = "flex"; };
const hideOverlay = () => { overlay.style.display = "none"; };

// ============================================================================
// HOST
// ============================================================================
async function runHost(mm: any) {
  const roomID: string = mm.clientID;
  const base = window.location.href.split("#")[0];
  const joinURL = `${base}#room=${roomID}`;

  const peers = new Map<string, { conn: any; player: netplayjs.NetplayPlayer; inputQueue: DefaultInput[] }>();
  let nextID = 1;

  const renderUI = () => {
    const n = peers.size + 1;
    setOverlay(`
      <div style="font-size:22px;color:#FFD700;font-weight:bold">🎄 CHRISTMAS DASH</div>
      <div style="font-size:13px;color:#88ccff">Share this link:</div>
      <div style="font-size:11px;background:#1a2a3a;padding:8px 14px;border-radius:6px;
           word-break:break-all;max-width:600px">${joinURL}</div>
      <div style="font-size:14px;color:#aaa">${n} player${n !== 1 ? "s" : ""} in lobby</div>
      <div style="font-size:13px;color:#88ff88;margin-top:8px">Press <b>Enter</b> to start!</div>
    `);
  };
  renderUI();

  mm.onConnection.on((conn: any) => {
    const id = nextID++;
    const player = new netplayjs.NetplayPlayer(id, false, false);
    conn.on("open", () => {
      peers.set(conn.peerID, { conn, player, inputQueue: [] });
      conn.send({ type: "welcome", playerIndex: id });
      renderUI();
    });
    conn.on("data", (data: any) => {
      if (data.type === "input") {
        const e = peers.get(conn.peerID);
        if (e) {
          const inp = new DefaultInput();
          inp.keysHeld    = data.keysHeld    ?? {};
          inp.keysPressed = data.keysPressed ?? {};
          e.inputQueue.push(inp);
        }
      }
    });
    conn.onClose.on(() => { peers.delete(conn.peerID); renderUI(); });
  });

  // Wait for host to press Enter
  await new Promise<void>((res) => {
    window.addEventListener("keydown", function h(e) {
      if (e.key === "Enter") { window.removeEventListener("keydown", h); res(); }
    });
  });

  hideOverlay();

  const hostPlayer = new netplayjs.NetplayPlayer(0, true, true);
  const allPlayers = [hostPlayer, ...Array.from(peers.values()).map(p => p.player)];
  const game = new ChristmasRaceGame(canvas, allPlayers);

  for (const { conn, player } of peers.values()) {
    conn.send({ type: "start", playerCount: allPlayers.length, yourIndex: player.getID() });
  }

  let last = performance.now(), accum = 0;
  const loop = (now: number) => {
    accum += now - last; last = now;
    while (accum >= TICK_MS) {
      accum -= TICK_MS;
      const inputs = new Map<netplayjs.NetplayPlayer, DefaultInput>();
      inputs.set(hostPlayer, inputReader.getInput());
      for (const e of peers.values()) {
        inputs.set(e.player, e.inputQueue.shift() ?? new DefaultInput());
      }
      game.tick(inputs);
      const state = game.serialize();
      for (const { conn } of peers.values()) conn.send({ type: "state", state });
    }
    game.draw(canvas);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ============================================================================
// CLIENT
// ============================================================================
async function runClient(mm: any, roomID: string) {
  setOverlay(`<div style="font-size:18px;color:#88ccff">Connecting to room…</div>`);

  const conn = mm.connectPeer(roomID);

  await new Promise<void>((res, rej) => {
    conn.on("open", () => res());
    conn.onClose.on(() => rej(new Error("connection closed before open")));
  });

  setOverlay(`<div style="font-size:18px;color:#88ccff">Waiting for host to start…</div>`);

  let game: ChristmasRaceGame | null = null;

  conn.on("data", (data: any) => {
    if (data.type === "start") {
      const players = Array.from({ length: data.playerCount }, (_, i) =>
        new netplayjs.NetplayPlayer(i, i === data.yourIndex, i === 0)
      );
      game = new ChristmasRaceGame(canvas, players);
      hideOverlay();
    }
    if (data.type === "state" && game) {
      game.deserialize(data.state);
    }
  });

  let last = performance.now(), accum = 0;
  const loop = (now: number) => {
    accum += now - last; last = now;
    while (accum >= TICK_MS) {
      accum -= TICK_MS;
      const inp = inputReader.getInput();
      conn.send({ type: "input", keysHeld: inp.keysHeld, keysPressed: inp.keysPressed });
    }
    if (game) game.draw(canvas);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ============================================================================
// Entry point
// ============================================================================
(async () => {
  const mm = new MatchmakingClient();
  await new Promise<void>((res) => { mm.onRegistered.once(() => res()); });

  const room = new URLSearchParams(window.location.hash.slice(1)).get("room");
  if (room) {
    await runClient(mm, room);
  } else {
    await runHost(mm);
  }
})();

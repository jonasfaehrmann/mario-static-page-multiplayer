// Thin glue module: exposes netplayjs MatchmakingClient + PeerConnection
// as window.NetplayRoom so plain-JS game.js can use it without webpack.
// @ts-ignore — internal netplayjs import not in public API
import { MatchmakingClient } from "netplayjs/src/matchmaking/client";

export { MatchmakingClient };

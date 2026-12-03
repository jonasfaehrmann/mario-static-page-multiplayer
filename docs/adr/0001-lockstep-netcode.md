# Use LockstepWrapper over RollbackWrapper for multiplayer sync

The Mario physics engine uses plain JS floating-point arithmetic with no determinism guarantees across browser engines. Rollback netcode requires all peers to simulate identically from a shared state — any float divergence causes permanent desync that the rollback can't correct. We chose LockstepWrapper, which advances each tick only after all players' inputs arrive, eliminating divergence entirely at the cost of input latency equal to the highest-latency peer. For a party racing game with casual latency expectations, this trade-off is correct.

## Considered Options

- **RollbackWrapper**: Lower perceived input lag for the local player, but requires strict determinism. Would need to replace all float physics with fixed-point arithmetic — a significant rewrite of the ported Mario engine.
- **LockstepWrapper**: Adds ~1 tick of input lag per high-latency peer. Acceptable for a Christmas party game; unacceptable for a fighting game.

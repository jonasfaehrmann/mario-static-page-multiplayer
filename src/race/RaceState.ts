export enum RacePhase {
  LOBBY     = "lobby",
  COUNTDOWN = "countdown",
  RACING    = "racing",
  RESULTS   = "results",
  CUP_END   = "cup_end",
}

const POINTS = [10, 7, 5, 3];
const DEFAULT_POINTS = 1;

export function awardPoints(finishPosition: number): number {
  return POINTS[finishPosition] ?? DEFAULT_POINTS;
}

export class RaceState {
  phase: RacePhase = RacePhase.LOBBY;
  levelIndex: number = 0;
  tickCount: number = 0;
  countdownEndTick: number = 0;
  resultsEndTick: number = 0;

  finishOrder: string[] = [];          // player IDs in finish order
  finishTicks: Record<string, number> = {};
  cumulativePoints: Record<string, number> = {};

  totalPlayerCount: number;

  constructor(playerIds: string[]) {
    this.totalPlayerCount = playerIds.length;
    for (const id of playerIds) {
      this.cumulativePoints[id] = 0;
    }
  }

  recordFinish(playerId: string, tick: number): number {
    if (this.finishOrder.includes(playerId)) return -1;
    const position = this.finishOrder.length;
    this.finishOrder.push(playerId);
    this.finishTicks[playerId] = tick;
    const pts = awardPoints(position);
    this.cumulativePoints[playerId] = (this.cumulativePoints[playerId] ?? 0) + pts;
    return position;
  }

  awardDNF(playerId: string): void {
    if (!this.finishOrder.includes(playerId)) {
      this.finishOrder.push(playerId);
      this.cumulativePoints[playerId] = (this.cumulativePoints[playerId] ?? 0) + DEFAULT_POINTS;
    }
  }

  getRaceEndThreshold(): number {
    return Math.ceil(this.totalPlayerCount * 0.5);
  }

  isRaceOver(): boolean {
    return this.finishOrder.length >= this.getRaceEndThreshold();
  }

  getRankedPlayers(): Array<{ id: string; points: number }> {
    return Object.entries(this.cumulativePoints)
      .map(([id, points]) => ({ id, points }))
      .sort((a, b) => b.points - a.points);
  }

  serialize(): object {
    return {
      phase: this.phase,
      levelIndex: this.levelIndex,
      tickCount: this.tickCount,
      countdownEndTick: this.countdownEndTick,
      resultsEndTick: this.resultsEndTick,
      finishOrder: [...this.finishOrder],
      finishTicks: { ...this.finishTicks },
      cumulativePoints: { ...this.cumulativePoints },
      totalPlayerCount: this.totalPlayerCount,
    };
  }

  deserialize(data: Record<string, unknown>): void {
    this.phase = data.phase as RacePhase;
    this.levelIndex = data.levelIndex as number;
    this.tickCount = data.tickCount as number;
    this.countdownEndTick = data.countdownEndTick as number;
    this.resultsEndTick = data.resultsEndTick as number;
    this.finishOrder = data.finishOrder as string[];
    this.finishTicks = data.finishTicks as Record<string, number>;
    this.cumulativePoints = data.cumulativePoints as Record<string, number>;
    this.totalPlayerCount = data.totalPlayerCount as number;
  }
}

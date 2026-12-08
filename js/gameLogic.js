/**
 * Pure, DOM-free game engine for The HandType Cricket.
 */

export const VALID_NUMBERS = [0, 1, 2, 3, 4, 5, 6];

/**
 * Picks a uniform random integer from 0 to 6, independent of player input.
 * @param {() => number} rng - Optional random function returning [0, 1) for deterministic testing.
 * @returns {number}
 */
export function getComputerPick(rng = Math.random) {
  return Math.floor(rng() * 7);
}

/**
 * Resolves the coin toss and determines initial roles.
 * @param {'heads' | 'tails'} playerCall
 * @param {'bat' | 'bowl'} winnerChoice - Used if player wins toss; CPU picks randomly if CPU wins.
 * @param {() => number} rng
 * @returns {{ coinResult: 'heads' | 'tails', winner: 'player' | 'cpu', playerInitialRole: 'batting' | 'bowling' }}
 */
export function resolveToss(playerCall, winnerChoice = 'bat', rng = Math.random) {
  const normalizedCall = playerCall.toLowerCase();
  if (normalizedCall !== 'heads' && normalizedCall !== 'tails') {
    throw new Error('Invalid toss call. Must be "heads" or "tails".');
  }

  const coinResult = rng() < 0.5 ? 'heads' : 'tails';
  const winner = coinResult === normalizedCall ? 'player' : 'cpu';

  let playerInitialRole;
  if (winner === 'player') {
    if (winnerChoice !== 'bat' && winnerChoice !== 'bowl') {
      throw new Error('Invalid choice. Must be "bat" or "bowl".');
    }
    playerInitialRole = winnerChoice === 'bat' ? 'batting' : 'bowling';
  } else {
    const cpuChoice = rng() < 0.5 ? 'bat' : 'bowl';
    playerInitialRole = cpuChoice === 'bat' ? 'bowling' : 'batting';
  }

  return {
    coinResult,
    winner,
    playerInitialRole,
  };
}

/**
 * Evaluates a single delivery and returns a standardized ball record.
 * @param {object} params
 * @param {number} params.ballNumber - 1-based ball number in the current innings.
 * @param {number} params.playerPick - Integer 0..6.
 * @param {number} params.cpuPick - Integer 0..6.
 * @param {'batting' | 'bowling'} params.playerRole - Player's role on this delivery.
 * @returns {{ ballNumber: number, playerPick: number, cpuPick: number, runs: number, isOut: boolean, playerRole: 'batting' | 'bowling' }}
 */
export function resolveBall({ ballNumber, playerPick, cpuPick, playerRole }) {
  if (!Number.isInteger(playerPick) || playerPick < 0 || playerPick > 6) {
    throw new Error(`Invalid playerPick: ${playerPick}. Must be an integer from 0 to 6.`);
  }
  if (!Number.isInteger(cpuPick) || cpuPick < 0 || cpuPick > 6) {
    throw new Error(`Invalid cpuPick: ${cpuPick}. Must be an integer from 0 to 6.`);
  }
  if (playerRole !== 'batting' && playerRole !== 'bowling') {
    throw new Error(`Invalid playerRole: ${playerRole}. Must be "batting" or "bowling".`);
  }

  const isOut = playerPick === cpuPick;
  const batterPick = playerRole === 'batting' ? playerPick : cpuPick;
  const runs = isOut ? 0 : batterPick;

  return {
    ballNumber,
    playerPick,
    cpuPick,
    runs,
    isOut,
    playerRole,
  };
}

/**
 * Creates a fresh match state object after the toss.
 * @param {'batting' | 'bowling'} playerInitialRole
 * @returns {object}
 */
export function createMatchState(playerInitialRole) {
  if (playerInitialRole !== 'batting' && playerInitialRole !== 'bowling') {
    throw new Error('playerInitialRole must be "batting" or "bowling".');
  }

  return {
    innings: 1,
    playerRole: playerInitialRole,
    playerScore: 0,
    cpuScore: 0,
    target: null,
    isMatchOver: false,
    balls: [],
  };
}

/**
 * Advances the match state by playing one ball, handling innings transitions and chase termination.
 * @param {object} state - Current match state created by createMatchState.
 * @param {number} playerPick - Integer 0..6.
 * @param {number} [explicitCpuPick] - Optional override for deterministic tests; defaults to fair RNG.
 * @returns {{ state: object, ball: object, inningsEnded: boolean, matchResult: object | null }}
 */
export function playBall(state, playerPick, explicitCpuPick = getComputerPick()) {
  if (state.isMatchOver) {
    throw new Error('Cannot play ball: match is already over.');
  }

  const currentInningsBalls = state.balls.filter((b) => b.innings === state.innings);
  const ballNumber = currentInningsBalls.length + 1;

  const outcome = resolveBall({
    ballNumber,
    playerPick,
    cpuPick: explicitCpuPick,
    playerRole: state.playerRole,
  });

  const ballRecord = {
    ...outcome,
    innings: state.innings,
  };

  const nextState = {
    ...state,
    balls: [...state.balls, ballRecord],
  };

  if (state.playerRole === 'batting') {
    nextState.playerScore += outcome.runs;
  } else {
    nextState.cpuScore += outcome.runs;
  }

  let inningsEnded = false;

  if (state.innings === 1) {
    if (outcome.isOut) {
      inningsEnded = true;
      const firstInningsScore =
        state.playerRole === 'batting' ? nextState.playerScore : nextState.cpuScore;
      nextState.target = firstInningsScore + 1;
      nextState.innings = 2;
      nextState.playerRole = state.playerRole === 'batting' ? 'bowling' : 'batting';
    }
  } else if (state.innings === 2) {
    const chaserScore =
      state.playerRole === 'batting' ? nextState.playerScore : nextState.cpuScore;

    if (chaserScore >= nextState.target || outcome.isOut) {
      inningsEnded = true;
      nextState.isMatchOver = true;
    }
  }

  const matchResult = nextState.isMatchOver ? getMatchResult(nextState) : null;

  return {
    state: nextState,
    ball: ballRecord,
    inningsEnded,
    matchResult,
  };
}

/**
 * Computes the final match result once the match is complete.
 * @param {object} state
 * @returns {{ status: 'in_progress' | 'won' | 'lost' | 'tied', winner: 'player' | 'cpu' | 'none', playerScore: number, cpuScore: number, margin: string }}
 */
export function getMatchResult(state) {
  if (!state.isMatchOver) {
    return {
      status: 'in_progress',
      winner: 'none',
      playerScore: state.playerScore,
      cpuScore: state.cpuScore,
      margin: 'Match still in progress',
    };
  }

  if (state.playerScore > state.cpuScore) {
    const diff = state.playerScore - state.cpuScore;
    const margin =
      state.playerRole === 'batting'
        ? 'Player chased the target'
        : `Player won by ${diff} run${diff === 1 ? '' : 's'}`;
    return {
      status: 'won',
      winner: 'player',
      playerScore: state.playerScore,
      cpuScore: state.cpuScore,
      margin,
    };
  }

  if (state.cpuScore > state.playerScore) {
    const diff = state.cpuScore - state.playerScore;
    const margin =
      state.playerRole === 'bowling'
        ? 'CPU chased the target'
        : `CPU won by ${diff} run${diff === 1 ? '' : 's'}`;
    return {
      status: 'lost',
      winner: 'cpu',
      playerScore: state.playerScore,
      cpuScore: state.cpuScore,
      margin,
    };
  }

  return {
    status: 'tied',
    winner: 'none',
    playerScore: state.playerScore,
    cpuScore: state.cpuScore,
    margin: 'Match tied',
  };
}
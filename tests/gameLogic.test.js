import assert from 'node:assert/strict';
import {
  VALID_NUMBERS,
  getComputerPick,
  resolveToss,
  resolveBall,
  createMatchState,
  playBall,
  getMatchResult,
} from '../js/gameLogic.js';

// 1. Test RNG bounds (0 to 6 inclusive)
for (let i = 0; i < 500; i++) {
  const pick = getComputerPick();
  assert.ok(VALID_NUMBERS.includes(pick), `Expected pick in 0..6, got ${pick}`);
}

// 2. Test Toss resolution
const wonTossBat = resolveToss('heads', 'bat', () => 0.1); // < 0.5 => heads
assert.equal(wonTossBat.winner, 'player');
assert.equal(wonTossBat.playerInitialRole, 'batting');

let calls = 0;
const cpuBatsRng = () => (calls++ === 0 ? 0.8 : 0.1);
const lostTossCpuBats = resolveToss('heads', 'bat', cpuBatsRng);
assert.equal(lostTossCpuBats.winner, 'cpu');
assert.equal(lostTossCpuBats.playerInitialRole, 'bowling');

// 3. Test Matching-Numbers Rule (including 0 === 0)
for (const num of VALID_NUMBERS) {
  const outBall = resolveBall({
    ballNumber: 1,
    playerPick: num,
    cpuPick: num,
    playerRole: 'batting',
  });
  assert.equal(outBall.isOut, true, `Matching ${num} vs ${num} must be OUT`);
  assert.equal(outBall.runs, 0, 'OUT delivery must award 0 runs');
}

// 4. Test Non-Matching Scoring & Ball Record Fields
const scoringBall = resolveBall({
  ballNumber: 3,
  playerPick: 6,
  cpuPick: 2,
  playerRole: 'batting',
});
assert.deepEqual(scoringBall, {
  ballNumber: 3,
  playerPick: 6,
  cpuPick: 2,
  runs: 6,
  isOut: false,
  playerRole: 'batting',
});

// 5. Test Full Match: 1st Innings Target Setting + 2nd Innings Successful Chase
let state = createMatchState('batting');

// Innings 1: Player scores 4 + 6 = 10, then gets out on 0 vs 0
({ state } = playBall(state, 4, 1));
({ state } = playBall(state, 6, 3));
const innings1End = playBall(state, 0, 0);
state = innings1End.state;

assert.equal(innings1End.inningsEnded, true);
assert.equal(state.playerScore, 10);
assert.equal(state.target, 11);
assert.equal(state.innings, 2);
assert.equal(state.playerRole, 'bowling');

// Innings 2: CPU chases 11 -> scores 6 + 6 = 12 (passes target without getting out)
({ state } = playBall(state, 2, 6));
const chaseWin = playBall(state, 1, 6);
state = chaseWin.state;

assert.equal(chaseWin.inningsEnded, true);
assert.equal(state.isMatchOver, true);
assert.equal(state.cpuScore, 12);
assert.equal(chaseWin.matchResult.status, 'lost');
assert.equal(chaseWin.matchResult.winner, 'cpu');

// 6. Test Defending a Target (Chaser gets OUT before reaching target)
let defendState = createMatchState('batting');
({ state: defendState } = playBall(defendState, 5, 2)); // Player: 5
({ state: defendState } = playBall(defendState, 3, 3)); // Player OUT -> Target: 6
const defendWin = playBall(defendState, 4, 4); // CPU OUT on 0 -> Player wins by 5 runs

assert.equal(defendWin.state.isMatchOver, true);
assert.equal(defendWin.matchResult.status, 'won');
assert.equal(defendWin.matchResult.margin, 'Player won by 5 runs');

// 7. Test Tied Match
let tieState = createMatchState('batting');
({ state: tieState } = playBall(tieState, 4, 1)); // Player: 4
({ state: tieState } = playBall(tieState, 2, 2)); // Player OUT -> Target: 5
({ state: tieState } = playBall(tieState, 1, 4)); // CPU: 4 (scores tied)
const tieEnd = playBall(tieState, 5, 5); // CPU OUT at 4

assert.equal(tieEnd.matchResult.status, 'tied');
assert.equal(getMatchResult(tieEnd.state).winner, 'none');

console.log('All HandType Cricket gameLogic tests passed!');
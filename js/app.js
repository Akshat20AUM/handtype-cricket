import { resolveToss, createMatchState, playBall } from './gameLogic.js';

let matchState = null;
let pendingCpuRole = null;

// Screen Elements
const screens = {
  start: document.getElementById('screen-start'),
  game: document.getElementById('screen-game'),
  result: document.getElementById('screen-result'),
};

// Toss Elements
const viewToss = document.getElementById('view-toss');
const tossCallButtons = document.getElementById('toss-call-buttons');
const tossOutcomeBox = document.getElementById('toss-outcome-box');
const tossResultText = document.getElementById('toss-result-text');
const tossChoiceButtons = document.getElementById('toss-choice-buttons');
const btnStartInnings = document.getElementById('btn-start-innings');

// Match Elements
const viewMatch = document.getElementById('view-match');
const hudInnings = document.getElementById('hud-innings');
const hudRole = document.getElementById('hud-role');
const hudScore = document.getElementById('hud-score');
const hudTargetBox = document.getElementById('hud-target-box');
const hudTarget = document.getElementById('hud-target');
const hudBalls = document.getElementById('hud-balls');
const revealPlayer = document.getElementById('reveal-player');
const revealCpu = document.getElementById('reveal-cpu');
const statusMessage = document.getElementById('status-message');
const numberPad = document.getElementById('number-pad');
const numButtons = document.querySelectorAll('.num-btn');
const btnNextInnings = document.getElementById('btn-next-innings');

// Result Elements
const resultTitle = document.getElementById('result-title');
const resultMargin = document.getElementById('result-margin');
const finalPlayerScore = document.getElementById('final-player-score');
const finalCpuScore = document.getElementById('final-cpu-score');

function showScreen(screenName) {
  Object.entries(screens).forEach(([key, el]) => {
    el.hidden = key !== screenName;
  });
}

function resetTossUI() {
  matchState = null;
  pendingCpuRole = null;
  viewToss.hidden = false;
  viewMatch.hidden = true;
  tossCallButtons.hidden = false;
  tossOutcomeBox.hidden = true;
  tossChoiceButtons.hidden = true;
  btnStartInnings.hidden = true;
}

function startMatchWithRole(playerInitialRole) {
  matchState = createMatchState(playerInitialRole);
  viewToss.hidden = true;
  viewMatch.hidden = false;
  btnNextInnings.hidden = true;
  setNumberPadEnabled(true);

  revealPlayer.textContent = '-';
  revealCpu.textContent = '-';
  statusMessage.textContent =
    playerInitialRole === 'batting'
      ? 'You are batting! Pick 0–6 to score runs.'
      : 'You are bowling! Match the CPU pick (0–6) to take a wicket.';

  updateHUD();
}

function updateHUD() {
  if (!matchState) return;

  hudInnings.textContent = matchState.innings === 1 ? '1st Innings' : '2nd Innings';
  hudRole.textContent = matchState.playerRole === 'batting' ? 'Batting' : 'Bowling';

  const currentScore =
    matchState.playerRole === 'batting' ? matchState.playerScore : matchState.cpuScore;
  hudScore.textContent = currentScore;

  const inningsBalls = matchState.balls.filter((b) => b.innings === matchState.innings).length;
  hudBalls.textContent = inningsBalls;

  if (matchState.innings === 2 && matchState.target !== null) {
    hudTargetBox.hidden = false;
    hudTarget.textContent = matchState.target;
  } else {
    hudTargetBox.hidden = true;
  }
}

function setNumberPadEnabled(enabled) {
  numButtons.forEach((btn) => {
    btn.disabled = !enabled;
  });
}

function handlePlayerPick(pick) {
  if (!matchState || matchState.isMatchOver || !btnNextInnings.hidden) return;

  const turn = playBall(matchState, pick);
  matchState = turn.state;

  // Reveal both numbers simultaneously
  revealPlayer.textContent = turn.ball.playerPick;
  revealCpu.textContent = turn.ball.cpuPick;
  updateHUD();

  if (turn.ball.isOut) {
    statusMessage.textContent =
      turn.ball.playerRole === 'batting'
        ? `OUT! Both picked ${turn.ball.playerPick}. Your innings is over.`
        : `WICKET! Both picked ${turn.ball.playerPick}. CPU is all out!`;
  } else {
    const scorer = turn.ball.playerRole === 'batting' ? 'You' : 'CPU';
    statusMessage.textContent = `${scorer} scored ${turn.ball.runs} run${turn.ball.runs === 1 ? '' : 's'}!`;
  }

  if (turn.matchResult) {
    setNumberPadEnabled(false);
    setTimeout(() => showResultScreen(turn.matchResult), 900);
  } else if (turn.inningsEnded) {
    setNumberPadEnabled(false);
    statusMessage.textContent += ` Target to chase: ${matchState.target}.`;
    btnNextInnings.hidden = false;
  }
}

function showResultScreen(result) {
  if (result.status === 'won') {
    resultTitle.textContent = 'Victory!';
  } else if (result.status === 'lost') {
    resultTitle.textContent = 'Defeat';
  } else {
    resultTitle.textContent = 'Match Tied';
  }

  resultMargin.textContent = result.margin;
  finalPlayerScore.textContent = result.playerScore;
  finalCpuScore.textContent = result.cpuScore;
  showScreen('result');
}

// Event Listeners
document.getElementById('btn-start').addEventListener('click', () => {
  resetTossUI();
  showScreen('game');
});

tossCallButtons.addEventListener('click', (e) => {
  const call = e.target.dataset.toss;
  if (!call) return;

  const toss = resolveToss(call);
  tossCallButtons.hidden = true;
  tossOutcomeBox.hidden = false;

  if (toss.winner === 'player') {
    tossResultText.textContent = `It's ${toss.coinResult.toUpperCase()}! You won the toss. Choose to bat or bowl:`;
    tossChoiceButtons.hidden = false;
  } else {
    pendingCpuRole = toss.playerInitialRole;
    const cpuDecision = pendingCpuRole === 'bowling' ? 'bat' : 'bowl';
    tossResultText.textContent = `It's ${toss.coinResult.toUpperCase()}! CPU won the toss and chose to ${cpuDecision} first.`;
    btnStartInnings.hidden = false;
  }
});

tossChoiceButtons.addEventListener('click', (e) => {
  const roleChoice = e.target.dataset.role;
  if (!roleChoice) return;
  startMatchWithRole(roleChoice === 'bat' ? 'batting' : 'bowling');
});

btnStartInnings.addEventListener('click', () => {
  if (pendingCpuRole) {
    startMatchWithRole(pendingCpuRole);
  }
});

numberPad.addEventListener('click', (e) => {
  const numStr = e.target.dataset.num;
  if (numStr === undefined) return;
  handlePlayerPick(Number(numStr));
});

btnNextInnings.addEventListener('click', () => {
  btnNextInnings.hidden = true;
  revealPlayer.textContent = '-';
  revealCpu.textContent = '-';
  setNumberPadEnabled(true);
  statusMessage.textContent =
    matchState.playerRole === 'batting'
      ? `2nd Innings: Chase ${matchState.target} runs!`
      : `2nd Innings: Defend ${matchState.target - 1} runs!`;
  updateHUD();
});

document.getElementById('btn-play-again').addEventListener('click', () => {
  resetTossUI();
  showScreen('game');
});

// Keyboard support (keys 0 to 6)
document.addEventListener('keydown', (e) => {
  if (screens.game.hidden || viewMatch.hidden) return;
  if (e.key >= '0' && e.key <= '6') {
    handlePlayerPick(Number(e.key));
  }
});
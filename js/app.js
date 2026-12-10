import { ScreenManager } from './screenManager.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './settings.js';
import { preloadAssets } from './preloader.js';
import { resolveToss, createMatchState, playBall } from './gameLogic.js';

const router = new ScreenManager(['start', 'loading', 'menu', 'settings', 'game']);
let activeSettings = loadSettings();
let draftSettings = { ...activeSettings };
let previousScreenBeforeSettings = 'menu';

// Match State
let matchState = null;
let pendingCpuRole = null;

// =========================================================
// SETTINGS UI SYNC
// =========================================================
const sliderMusic = document.getElementById('slider-music');
const sliderSfx = document.getElementById('slider-sfx');
const valMusic = document.getElementById('val-music');
const valSfx = document.getElementById('val-sfx');
const toggleMute = document.getElementById('toggle-mute');
const toggleText = toggleMute.querySelector('.toggle-text');

function updateSliderFill(slider, colorHex) {
  const pct = slider.value;
  slider.style.background = `linear-gradient(90deg, ${colorHex} 0%, ${colorHex} ${pct}%, #384e66 ${pct}%, #384e66 100%)`;
}

function renderSettingsControls(settings) {
  sliderMusic.value = settings.musicVolume;
  sliderSfx.value = settings.sfxVolume;
  valMusic.textContent = `${settings.musicVolume}%`;
  valSfx.textContent = `${settings.sfxVolume}%`;

  toggleMute.setAttribute('aria-checked', String(settings.muted));
  toggleText.textContent = settings.muted ? 'ON' : 'OFF';

  updateSliderFill(sliderMusic, '#3ae028');
  updateSliderFill(sliderSfx, '#1ea8ff');
}

function openSettingsFrom(originScreen) {
  previousScreenBeforeSettings = originScreen;
  draftSettings = { ...activeSettings };
  renderSettingsControls(draftSettings);
  router.show('settings');
}

sliderMusic.addEventListener('input', () => {
  draftSettings.musicVolume = Number(sliderMusic.value);
  valMusic.textContent = `${draftSettings.musicVolume}%`;
  updateSliderFill(sliderMusic, '#3ae028');
});

sliderSfx.addEventListener('input', () => {
  draftSettings.sfxVolume = Number(sliderSfx.value);
  valSfx.textContent = `${draftSettings.sfxVolume}%`;
  updateSliderFill(sliderSfx, '#1ea8ff');
});

toggleMute.addEventListener('click', () => {
  draftSettings.muted = !draftSettings.muted;
  renderSettingsControls(draftSettings);
});

document.getElementById('btn-reset-settings').addEventListener('click', () => {
  draftSettings = { ...DEFAULT_SETTINGS };
  renderSettingsControls(draftSettings);
});

document.getElementById('btn-apply-settings').addEventListener('click', () => {
  activeSettings = { ...draftSettings };
  saveSettings(activeSettings);
  router.show(previousScreenBeforeSettings);
});

document.getElementById('btn-settings-back').addEventListener('click', () => {
  router.show(previousScreenBeforeSettings);
});

// =========================================================
// START -> LOADING -> MENU NAVIGATION
// =========================================================
const loadBarFill = document.getElementById('load-bar-fill');
const loadBarWrapper = document.getElementById('load-bar-wrapper');
const loadPercent = document.getElementById('load-percent');

function beginLoadingSequence() {
  router.show('loading');
  preloadAssets({
    onProgress(pct) {
      loadBarFill.style.width = `${pct}%`;
      loadBarWrapper.setAttribute('aria-valuenow', String(pct));
      loadPercent.textContent = `${pct}%`;
    },
    onComplete() {
      router.show('menu');
    },
  });
}

document.getElementById('btn-tap-play').addEventListener('click', beginLoadingSequence);
document.getElementById('btn-start-settings').addEventListener('click', () => openSettingsFrom('start'));

// Info Modal (Rules & Match History Placeholder)
const infoTitle = document.getElementById('modal-info-title');
const infoBody = document.getElementById('modal-info-body');

function openInfoModal(title, htmlContent) {
  infoTitle.textContent = title;
  infoBody.innerHTML = htmlContent;
  router.openModal('modal-info');
}

document.getElementById('btn-start-rules').addEventListener('click', () => {
  openInfoModal(
    'How to Play',
    `
    <p><strong>1. Coin Toss:</strong> Call Heads or Tails. The winner chooses to Bat or Bowl first.</p>
    <p><strong>2. Simultaneous Picks:</strong> Pick a number from <strong>0 to 6</strong>. The CPU picks at the exact same time.</p>
    <p><strong>3. Runs & Outs:</strong> If both numbers match (including <strong>0 vs 0</strong>), the batter is <strong>OUT!</strong> Otherwise, the batter scores their chosen number.</p>
    <p><strong>4. The Chase:</strong> Beat the 1st innings target in the 2nd innings to win!</p>
    `
  );
});

function showHistoryModal() {
  openInfoModal(
    'Match History',
    `<p>No saved matches yet. Select <strong>Classic Mode</strong> and play your first match!</p>`
  );
}

document.getElementById('btn-start-trophy').addEventListener('click', showHistoryModal);
document.getElementById('btn-open-history').addEventListener('click', showHistoryModal);
document.getElementById('btn-close-info').addEventListener('click', () => router.closeModal('modal-info'));

// Menu Buttons & Select Mode Popup
document.getElementById('btn-menu-back').addEventListener('click', () => router.show('start'));
document.getElementById('btn-open-modes').addEventListener('click', () => router.openModal('modal-select-mode'));
document.getElementById('btn-close-modes').addEventListener('click', () => router.closeModal('modal-select-mode'));
document.getElementById('btn-open-settings').addEventListener('click', () => openSettingsFrom('menu'));

document.getElementById('btn-mode-classic').addEventListener('click', () => {
  router.closeModal('modal-select-mode');
  resetMatchUI();
  router.show('game');
});

// =========================================================
// CLASSIC MATCH CONTROLLER (Uses pure gameLogic.js)
// =========================================================
const viewToss = document.getElementById('view-toss');
const tossCallButtons = document.getElementById('toss-call-buttons');
const tossOutcomeBox = document.getElementById('toss-outcome-box');
const tossResultText = document.getElementById('toss-result-text');
const tossChoiceButtons = document.getElementById('toss-choice-buttons');
const btnStartInnings = document.getElementById('btn-start-innings');

const viewMatch = document.getElementById('view-match');
const viewResult = document.getElementById('view-result');
const hudInnings = document.getElementById('hud-innings');
const hudRole = document.getElementById('hud-role');
const hudScore = document.getElementById('hud-score');
const hudTargetBox = document.getElementById('hud-target-box');
const hudTarget = document.getElementById('hud-target');
const hudBalls = document.getElementById('hud-balls');
const revealPlayer = document.getElementById('reveal-player');
const revealCpu = document.getElementById('reveal-cpu');
const statusMessage = document.getElementById('status-message');
const numButtons = document.querySelectorAll('.num-key');
const btnNextInnings = document.getElementById('btn-next-innings');

function resetMatchUI() {
  matchState = null;
  pendingCpuRole = null;
  viewToss.hidden = false;
  viewMatch.hidden = true;
  viewResult.hidden = true;
  tossCallButtons.hidden = false;
  tossOutcomeBox.hidden = true;
  tossChoiceButtons.hidden = true;
  btnStartInnings.hidden = true;
}

function startInnings(role) {
  matchState = createMatchState(role);
  viewToss.hidden = true;
  viewMatch.hidden = false;
  btnNextInnings.hidden = true;
  numButtons.forEach((b) => (b.disabled = false));
  revealPlayer.textContent = '-';
  revealCpu.textContent = '-';
  statusMessage.textContent =
    role === 'batting' ? 'You are batting! Pick 0–6.' : 'You are bowling! Match the CPU to take a wicket.';
  syncHUD();
}

function syncHUD() {
  if (!matchState) return;
  hudInnings.textContent = matchState.innings === 1 ? '1st Innings' : '2nd Innings';
  hudRole.textContent = matchState.playerRole === 'batting' ? 'Batting' : 'Bowling';
  hudScore.textContent = matchState.playerRole === 'batting' ? matchState.playerScore : matchState.cpuScore;
  hudBalls.textContent = matchState.balls.filter((b) => b.innings === matchState.innings).length;

  if (matchState.innings === 2 && matchState.target !== null) {
    hudTargetBox.hidden = false;
    hudTarget.textContent = matchState.target;
  } else {
    hudTargetBox.hidden = true;
  }
}

function handlePick(num) {
  if (!matchState || matchState.isMatchOver || !btnNextInnings.hidden) return;
  const turn = playBall(matchState, num);
  matchState = turn.state;

  revealPlayer.textContent = turn.ball.playerPick;
  revealCpu.textContent = turn.ball.cpuPick;
  syncHUD();

  if (turn.ball.isOut) {
    statusMessage.textContent = `OUT! Both picked ${turn.ball.playerPick}!`;
  } else {
    const who = turn.ball.playerRole === 'batting' ? 'You' : 'CPU';
    statusMessage.textContent = `${who} scored ${turn.ball.runs} run${turn.ball.runs === 1 ? '' : 's'}!`;
  }

  if (turn.matchResult) {
    numButtons.forEach((b) => (b.disabled = true));
    setTimeout(() => {
      viewMatch.hidden = true;
      viewResult.hidden = false;
      document.getElementById('result-title').textContent =
        turn.matchResult.status === 'won' ? 'VICTORY!' : turn.matchResult.status === 'lost' ? 'DEFEAT' : 'TIED';
      document.getElementById('result-margin').textContent = turn.matchResult.margin;
      document.getElementById('final-player-score').textContent = turn.matchResult.playerScore;
      document.getElementById('final-cpu-score').textContent = turn.matchResult.cpuScore;
    }, 850);
  } else if (turn.inningsEnded) {
    numButtons.forEach((b) => (b.disabled = true));
    statusMessage.textContent += ` Target: ${matchState.target}`;
    btnNextInnings.hidden = false;
  }
}

tossCallButtons.addEventListener('click', (e) => {
  const call = e.target.dataset.toss;
  if (!call) return;
  const toss = resolveToss(call);
  tossCallButtons.hidden = true;
  tossOutcomeBox.hidden = false;

  if (toss.winner === 'player') {
    tossResultText.textContent = `It's ${toss.coinResult.toUpperCase()}! You won the toss:`;
    tossChoiceButtons.hidden = false;
  } else {
    pendingCpuRole = toss.playerInitialRole;
    tossResultText.textContent = `It's ${toss.coinResult.toUpperCase()}! CPU chose to ${
      pendingCpuRole === 'bowling' ? 'bat' : 'bowl'
    } first.`;
    btnStartInnings.hidden = false;
  }
});

tossChoiceButtons.addEventListener('click', (e) => {
  if (e.target.dataset.role) {
    startInnings(e.target.dataset.role === 'bat' ? 'batting' : 'bowling');
  }
});

btnStartInnings.addEventListener('click', () => pendingCpuRole && startInnings(pendingCpuRole));

document.getElementById('number-pad').addEventListener('click', (e) => {
  if (e.target.dataset.num !== undefined) handlePick(Number(e.target.dataset.num));
});

btnNextInnings.addEventListener('click', () => {
  btnNextInnings.hidden = true;
  revealPlayer.textContent = '-';
  revealCpu.textContent = '-';
  numButtons.forEach((b) => (b.disabled = false));
  statusMessage.textContent = `2nd Innings! Target is ${matchState.target}.`;
  syncHUD();
});

document.getElementById('btn-play-again').addEventListener('click', resetMatchUI);
document.getElementById('btn-result-menu').addEventListener('click', () => router.show('menu'));
document.getElementById('btn-game-exit').addEventListener('click', () => router.show('menu'));

// =========================================================
// KEYBOARD SUPPORT (Enter/Space on Start, Esc for Modals, 0-6 in Match)
// =========================================================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    router.closeAllModals();
    return;
  }

  if (router.currentScreen === 'start' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    beginLoadingSequence();
    return;
  }

  if (router.currentScreen === 'game' && !viewMatch.hidden && e.key >= '0' && e.key <= '6') {
    handlePick(Number(e.key));
  }
});

// Initialize settings visuals on boot
renderSettingsControls(activeSettings);
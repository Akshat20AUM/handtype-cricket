const IMAGE_ASSETS = [
  'assets/images/stadium-bg.png',
  'assets/images/logo.png',
  'assets/images/bat-stumps.png',
  'assets/images/ball.png',
  'assets/images/hands-clash.png',
];

const GAME_TIPS = [
  'Match the CPU’s number when bowling to take a wicket!',
  'Picking 0 is risky—if the CPU also picks 0, you are OUT!',
  'Watch for patterns, or mix up 1s and 6s to keep the CPU guessing.',
  'Use keys 0 to 6 on your keyboard for rapid-fire batting!',
  'In the 2nd innings, pass the target score to win immediately.',
];

export function preloadAssets({ onProgress, onComplete }) {
  const tipEl = document.getElementById('loading-tip-text');
  let tipIndex = 0;

  const tipTimer = setInterval(() => {
    tipIndex = (tipIndex + 1) % GAME_TIPS.length;
    if (tipEl) {
      tipEl.innerHTML = `<strong>Tip:</strong> ${GAME_TIPS[tipIndex]}`;
    }
  }, 1600);

  let loadedCount = 0;
  const total = IMAGE_ASSETS.length;
  const startTime = performance.now();
  const minDisplayMs = 1800; // Ensures the player can read the tip & see the bar fill smoothly

  const handleAssetDone = () => {
    loadedCount += 1;
    const rawPercent = Math.round((loadedCount / total) * 100);
    onProgress(rawPercent);

    if (loadedCount === total) {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minDisplayMs - elapsed);
      setTimeout(() => {
        clearInterval(tipTimer);
        onProgress(100);
        setTimeout(onComplete, 250);
      }, remaining);
    }
  };

  IMAGE_ASSETS.forEach((src) => {
    const img = new Image();
    img.onload = handleAssetDone;
    img.onerror = handleAssetDone; // Never stall the loading screen if a filename differs
    img.src = src;
  });
}
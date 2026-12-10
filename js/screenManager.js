export class ScreenManager {
  constructor(screenIds) {
    this.screens = {};
    screenIds.forEach((id) => {
      const el = document.getElementById(`screen-${id}`);
      if (el) this.screens[id] = el;
    });
    this.currentScreen = null;
  }

  show(screenId) {
    Object.entries(this.screens).forEach(([id, el]) => {
      const isTarget = id === screenId;
      el.hidden = !isTarget;
      el.classList.toggle('active', isTarget);
    });
    this.currentScreen = screenId;
  }

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.hidden = false;
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.hidden = true;
  }

  closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      m.hidden = true;
    });
  }
}
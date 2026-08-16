export class Input {
  constructor() {
    this.keys = new Set();
    this.actions = { left:false,right:false,jump:false,fire:false,grenade:false };
    this.prev = { ...this.actions };
    addEventListener('keydown', e => {
      this.keys.add(e.code);
      if (['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code)) e.preventDefault();
    }, { passive:false });
    addEventListener('keyup', e => this.keys.delete(e.code));

    document.querySelectorAll('[data-action]').forEach(btn => {
      const a = btn.dataset.action;
      const on = e => { e.preventDefault(); this.actions[a] = true; };
      const off = e => { e.preventDefault(); this.actions[a] = false; };
      btn.addEventListener('pointerdown', on, {passive:false});
      btn.addEventListener('pointerup', off, {passive:false});
      btn.addEventListener('pointercancel', off, {passive:false});
      btn.addEventListener('pointerleave', off, {passive:false});
    });
  }
  update() {
    this.prev = { ...this.current };
    this.current = {
      left: this.actions.left || this.keys.has('KeyA') || this.keys.has('ArrowLeft'),
      right: this.actions.right || this.keys.has('KeyD') || this.keys.has('ArrowRight'),
      jump: this.actions.jump || this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('Space'),
      fire: this.actions.fire || this.keys.has('KeyJ') || this.keys.has('KeyF'),
      grenade: this.actions.grenade || this.keys.has('KeyK') || this.keys.has('KeyG')
    };
    if (!this.prev.left && this.prev.left !== false) this.prev = { ...this.current };
  }
  pressed(name) { return this.current[name] && !this.prev[name]; }
}

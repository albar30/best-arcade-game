// Keyboard + mouse input. The beam is aimed with the mouse or the
// arrow keys; holding SPACE or the mouse button focuses the beam.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = canvas.width / 2;
    this.mouseY = 40;
    this.mouseDown = false;
    this.mouseSeen = false;
    this.pressed = new Set();
    this.clicked = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
      this.mouseSeen = true;
    });
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.mouseDown = true;
      this.clicked = true;
    });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
  }

  // True only on the frame the key went down.
  wasPressed(key) {
    return this.pressed.has(key);
  }

  down(key) {
    return this.keys.has(key);
  }

  get focusing() {
    return this.down(' ') || this.mouseDown;
  }

  get startPressed() {
    return this.wasPressed('Enter') || this.clicked;
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = false;
  }
}

'use strict';
window.LWM = { packed: Object.create(null) };

class Point {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
}
class Rectangle {
  constructor(x = 0, y = 0, width = 0, height = 0) {
    Object.assign(this, { x, y, width, height });
  }
  intersects(other) {
    return this.width > 0 && this.height > 0 && other.width > 0 && other.height > 0 &&
      this.x < other.x + other.width && other.x < this.x + this.width &&
      this.y < other.y + other.height && other.y < this.y + this.height;
  }
}

// Layers carry only a horizontal camera offset. All collision checks use stage coordinates.
class Layer {
  x = 0;
  children = [];
  addChild(sprite) {
    if (sprite.layer) sprite.layer.removeChild(sprite);
    sprite.layer = this;
    this.children.push(sprite);
  }
  removeChild(sprite) {
    const i = this.children.indexOf(sprite);
    if (i < 0) return;
    this.children.splice(i, 1);
    sprite.layer = null;
  }
  setChildIndex(sprite, index) {
    const i = this.children.indexOf(sprite);
    if (i < 0 || i === index) return;
    this.children.splice(i, 1);
    this.children.splice(index, 0, sprite);
  }
}

class Sprite {
  x = 0;
  y = 0;
  scaleX = 1;
  visible = true;
  currentFrame = 1;
  layer = null;
  flash = 0;
  fatal = false;
  constructor(clip) {
    this.clip = clip;
    this.frames = LWM.art.poses[clip];
    this.frameCount = this.frames.length;
  }
  pose(frame) { this.currentFrame = frame; }
  get frame() { return this.frames[this.currentFrame - 1]; }
  get width() { return this.frame[0][2] - this.frame[0][0]; }
  get height() { return this.frame[0][3] - this.frame[0][1]; }
  getRect() {
    const [left, top, right] = this.frame[0];
    const x = this.x + (this.layer?.x || 0);
    return new Rectangle(x + (this.scaleX < 0 ? -right : left), this.y + top, this.width, this.height);
  }
  impact(health) {
    if (this._health <= 0 || health >= this._health) return;
    this.fatal = health <= 0;
    this.flash = this.fatal ? 6 : 4;
    // Lethal hits outside an enemy's detection range must still run its death animation.
    if (this.fatal && this instanceof Enemy) this.activated = true;
  }
  tick() {
    if (this.flash > 0) --this.flash;
    if (this.autoPlay) this.pose(1 + this.currentFrame % this.frameCount);
  }
}

// Direction and action are independent. Each keeps the last key pressed, as in V6.
// Guns fire on release. Big Brother reads the held state for his spinning dash.
class Input {
  direction = '';
  action = '';
  TapActionRight = false;
  get DirectionLeft() { return this.direction === 'KeyA'; }
  get DirectionRight() { return this.direction === 'KeyD'; }
  get ActionUp() { return this.action === 'KeyI'; }
  get ActionLeft() { return this.action === 'KeyJ'; }
  get ActionDown() { return this.action === 'KeyW'; }
  get ActionRight() { return this.action === 'Space'; }
  change(code, down) {
    const slot = ['KeyA','KeyD'].includes(code) ? 'direction' :
      ['KeyJ','KeyI','KeyW','Space'].includes(code) ? 'action' : '';
    if (!slot) return false;
    if (down) this[slot] = code;
    else if (this[slot] === code) {
      if (code === 'Space') this.TapActionRight = true;
      this[slot] = '';
    }
    return true;
  }
  clear() { this.action = this.direction = ''; this.TapActionRight = false; }
}

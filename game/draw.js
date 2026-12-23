'use strict';
// Native 1920 × 1080 space. A pose carries local bounds and ordered image/path transforms.
// The same registration point is used by the renderer and the combat rectangles.
class Painter {
  constructor(canvas, arena) {
    this.ctx = canvas.getContext('2d', {alpha: false});
    this.ctx.imageSmoothingQuality = 'high';
    this.arena = arena;
    this.tmp = document.createElement('canvas');
    this.ink = this.tmp.getContext('2d');
    this.motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  backdrop(x) {
    const {front, far, top, height, speed} = this.arena;
    if (far) {
      // The original entrance and floor stay registered. Only the distant scenery moves slower.
      this.ctx.drawImage(far, x * (this.motion ? speed : 1), top, Constants.SCENE_WIDTH, height);
    }
    this.ctx.drawImage(front, x, 0, Constants.SCENE_WIDTH, 1080);
  }
  paths(ctx, id) {
    for (const [color, width, path] of LWM.art.paths[id]) {
      if (width) {
        ctx.lineWidth = width;
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.strokeStyle = color;
        ctx.stroke(path);
      } else {
        ctx.fillStyle = color;
        ctx.fill(path, 'evenodd');
      }
    }
  }
  body(ctx, parts) {
    for (const [id, a, b, c, d, x, y, alpha = 1] of parts) {
      if (alpha <= 0) continue;
      ctx.save();
      ctx.transform(a,b,c,d,x,y);
      ctx.globalAlpha = alpha;
      if (typeof id === 'number') ctx.drawImage(LWM.art.textures[id], 0, 0);
      else this.paths(ctx, id);
      ctx.restore();
    }
  }
  sprite(actor, offset = 0) {
    if (!actor.visible) return;
    const [[l, t, r, b], parts] = actor.frame;
    const x = actor.x + offset, y = actor.y, facing = actor.scaleX;
    if (x + Math.max(l * facing, r * facing) < 0 || x + Math.min(l * facing, r * facing) > 1920) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    if (!actor.flash && !actor.fatal) this.body(ctx, parts);
    else {
      // Isolate the entire fighter, preserving transparent edges and the authored death fade.
      const left = Math.floor(l) - 4, top = Math.floor(t) - 4;
      const w = Math.ceil(r) - left + 4, h = Math.ceil(b) - top + 4;
      if (this.tmp.width < w) this.tmp.width = w + 64;
      if (this.tmp.height < h) this.tmp.height = h + 64;
      const ink = this.ink;
      ink.clearRect(0, 0, w, h);
      ink.save();
      ink.translate(-left, -top);
      this.body(ink, parts);
      ink.restore();
      ink.save();
      ink.globalCompositeOperation = 'source-atop';
      ink.fillStyle = actor.fatal ? actor.flash ? 'rgba(255,18,24,.76)' : 'rgba(0,0,16,.54)' : 'rgba(255,247,222,.60)';
      ink.fillRect(0, 0, w, h);
      ink.restore();
      ctx.drawImage(this.tmp, 0, 0, w, h, left, top, w, h);
    }
    ctx.restore();
  }
  watch(game) {
    const c = this.ctx, {hud, hands} = LWM.art;
    c.save();
    c.translate(10,10);
    c.scale(1/7, 1/7);
    c.drawImage(hud.pad, -16, 157.65);
    c.drawImage(hud.handle, 3505, 142.05);
    c.drawImage(hud.watch, 0, 0);
    for (const transform of hands[game.ticks % hands.length]) {
      c.save();
      c.transform(...transform);
      c.translate(-100,-100);
      c.globalAlpha = .65;
      this.paths(c,'444.0');
      c.restore();
    }
    c.restore();
    const p = game.player;
    const health = clamp(p.GetHealth / 10, 0, 1), ammo = clamp(p.GetBulletNum / Constants.MAX_BULLET_NUM, 0, 1);
    if (health) c.drawImage(hud.life, 153, 74.3, 1240 * health / 7, 131 / 7);
    if (ammo) c.drawImage(hud.bulletstrip, 207.9, 171, 2002 * ammo / 7, 210 / 7);
    const [icon,x,y,w,h] = {
      mercenary: ['merc-icon',54.8,59.5,58.4,51.7],
      rayCallaway: ['ray-icon',58.8,55.5,44.4,55.55],
      bigLoser: ['bigloser-icon',60.75,58.5,44.46,50],
      bigBrother: ['bigbro-icon',61.3,58.5,43.41,50]
    }[game.mission.hero];
    this.ctx.drawImage(hud[icon], x, y, w, h);
  }
  paint(game) {
    this.backdrop(game.scene.x);
    for (const layer of [game.scene, game.actors, game.foreground]) {
      for (const actor of layer.children) this.sprite(actor, layer.x);
    }
    this.watch(game);
  }
}

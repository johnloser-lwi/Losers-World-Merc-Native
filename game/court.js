'use strict';
class HandballPlayer extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  throwing = false;
  hurting = false;
  playSound = false;
  moving = false;
  movingRange = 0;
  movedRange = 0;
  constructor(audio, clip) {
    super(clip);
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 18, true);
    this.walkAnimation = new Motion(this, 19, 39, true);
    this.throwAnimation = new Motion(this, 40, 82, false);
    this.hurtAnimation = new Motion(this, 83, 90, false);
    this.dieAnimation = new Motion(this, 91, this.frameCount, false);
    this.throwObject1 = new HandBall();
  }
  Enable(health, layer, x, y) {
    if (this._isEnabled) {
      return;
    }
    this.pose(1);
    this._health = Math.trunc(health);
    this._position = new Point(x, y);
    this.x = this._position.x;
    this.y = this._position.y;
    this._isEnabled = true;
    this.activated = true;
    layer.addChild(this);
    layer.addChild(this.throwObject1);
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    layer.removeChild(this.throwObject1);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.throwAnimation.Reset();
    this._isEnabled = false;
    this.throwing = false;
    this.moving = false;
    this.hurting = false;
    this.throwObject1.Disable();
  }
  ResetHealth(health) {
    this.impact(health);
    this.audio.PlaySound(Constants.BLOOD_SOUND);
    this._health = Math.trunc(health);
  }
  Update(player, layer) {
    let busy, distance;
    if (!this._isEnabled) {
      return;
    }
    if (player.BodyRect.intersects(this.throwObject1.getRect()) && this.throwObject1.visible) {
      this.throwObject1.Disable();
      player.ResetHealth(player.GetHealth - Constants.GOD_ATTACKING_VALUE);
    }
    if (this.currentFrame === 62) {
      this.throwObject1.Enable(this.scaleX, this._position.x + (100 * this.scaleX), this._position.y - 300);
    }
    this.throwObject1.Update();
    if (((this.throwObject1.x + layer.x) >= Constants.STAGE_WIDTH) || ((this.throwObject1.x + layer.x) < 0)) {
      this.throwObject1.Disable();
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 45) + layer.x, this._position.y - this.height, 100, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 55) + layer.x, this._position.y - this.height, 87, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.ResetHealth(this._health - player.GetAttack);
    }
    busy = ((this.hurting || this.throwing) || this.moving) || (this._health <= 0);
    if ((((distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)))) < 1200) && (this._health > 0)) && !busy) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if ((!this.throwObject1.visible && (distance <= 600)) && (distance > 200)) {
          this.throwing = true;
          this.hurtAnimation.Reset();
          this.throwAnimation.Reset();
          this.walkAnimation.Reset();
          this.facePlayer(player, layer);
          return;
        }
        if (distance <= 100) {
          this.throwing = false;
          this.hurtAnimation.Reset();
          this.throwAnimation.Reset();
          this.walkAnimation.Reset();
          this.facePlayer(player, layer);
          this.scaleX = this.scaleX * -1;
          this.moving = true;
          this.movingRange = Math.trunc(1000 * Math.random());
          this.movedRange = Math.trunc(this.movingRange);
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.hurtAnimation.Reset();
      this.throwAnimation.Reset();
      this.PositionSet(layer);
      return;
    }
    if (busy) {
      this.AnimationSet(layer, player);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.throwAnimation.Reset();
      this._position.x += (this.forward * Constants.GOD_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet() {
    if (this._health <= 0) {
      this.throwing = false;
      this.dieAnimation.Play();
      return;
    }
    if (this.hurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      return;
    }
    if (this.hurting) {
      this.hurtAnimation.Reset();
      this.hurting = false;
      return;
    }
    if (this.moving && (this.movedRange > 0)) {
      if ((this._position.x + this.movingRange) >= Constants.SCENE_WIDTH) {
        this.scaleX = -1;
      }
      if ((this._position.x - this.movingRange) <= 0) {
        this.scaleX = 1;
      }
      this._position.x += (this.forward * Constants.GOD_MOVING_SPEED);
      this.movedRange = Math.trunc(this.movedRange - Constants.GOD_MOVING_SPEED);
      this.walkAnimation.Play();
    } else {
      if (this.moving) {
        this.moving = false;
      }
    }
    if (this.throwing && !this.throwAnimation.Finished) {
      this.throwAnimation.Play();
      if ((this.currentFrame >= 40) && (this.currentFrame <= 51)) {
        this._position.x += (this.forward * Constants.GOD_MOVING_SPEED);
      }
      return;
    } else {
      if (this.throwing) {
        this.throwAnimation.Reset();
        this.throwing = false;
        return;
      }
    }
  }
}

class John extends HandballPlayer {
  constructor(audio) { super(audio, "John"); }
}

class James extends HandballPlayer {
  constructor(audio) { super(audio, "James"); }
}

class Brant extends HandballPlayer {
  constructor(audio) { super(audio, "Brant"); }
}

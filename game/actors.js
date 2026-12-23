'use strict';
class Actor extends Sprite {
  get GetHealth() {
    return this._health;
  }
  get ReadyToRemove() {
    return this.currentFrame === this.frameCount;
  }
  get GetPosition() {
    return this._position;
  }
}

class Fighter extends Actor {
  get GetAttack() {
    return this._attack;
  }
  get IsAlive() {
    return this._isAlive;
  }
  get IsAttacking() {
    return this._isAttacking;
  }
  get BulletRequest() {
    return this._bulletRequest;
  }
  get BodyRect() {
    return this._bodyRect;
  }
  get AttackRect() {
    return this._attackRect;
  }
  get FirePoint() {
    return this._firePoint;
  }
  get GetScale() {
    return this.scaleX;
  }
  SetPosition(point) {
    this._position = point;
  }
  CompleteBulletRequest() {
    this._bulletNum -= 1;
    this._bulletRequest = false;
  }
  get GetBulletNum() {
    return this._bulletNum;
  }
  SetScale(facing) {
    this.scaleX = facing;
  }
  Enable(health, layer, x, y) {
    this.pose(1);
    this._isHurting = false;
    this._isAttacking = false;
    this._health = Math.trunc(health);
    this._position.x = x;
    this._position.y = y;
    this.x = this._position.x;
    this.y = this._position.y;
    this.originY = y;
    this._isEnabled = true;
    this._bulletNum = Constants.MAX_BULLET_NUM;
    layer.addChild(this);
  }
  Disable(layer) {
    this.pose(1);
    layer.removeChild(this);
    this.dieAnimation.Reset();
    this.knifeAnimation.Reset();
    this.defaultAnimation.Reset();
    this.pushAnimation.Reset();
    this.walkingAnimation.Reset();
    this._isEnabled = false;
    this._isHurting = false;
    this.pushing = false;
    this.knifeAttacking = false;
    this.isJumping = false;
    this.scaleX = 1;
  }
  get GetBulletAttack() {
    return 1;
  }
}

class Enemy extends Actor {
  // Only rendering and authored hitboxes use scaleX. Movement and recoil always use world direction.
  authoredFacing = 1;
  get forward() { return this.scaleX * this.authoredFacing; }
  facePlayer(player, layer) {
    this.scaleX = (player.x > this.x + layer.x ? 1 : -1) * this.authoredFacing;
  }
  get BodyRect() {
    return this.bodyRect;
  }
  get IsEnable() {
    return this._isEnabled;
  }
  PositionSet(layer) {
    if (this._position.x < 200) {
      this._position.x = 200;
    }
    if (this._position.x > (Constants.SCENE_WIDTH - 200)) {
      this._position.x = Constants.SCENE_WIDTH - 200;
    }
    if (((this._position.x + layer.x) >= -400) && ((this._position.x + layer.x) <= (Constants.STAGE_WIDTH + 400))) {
      this.playSound = true;
    } else {
      this.playSound = false;
    }
    this.x = this._position.x;
    this.y = this._position.y;
  }
}

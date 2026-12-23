'use strict';
class QueenThrow extends Sprite {
  autoPlay = true;
  isEnabled = false;
  constructor(audio) {
    super("QueenThrow");
    this.visible = false;
    this.audio = audio;
  }
  Enable(facing, x, y) {
    this.scaleX = facing;
    this.x = x;
    this.y = y;
    this.visible = true;
    this.isEnabled = true;
    this.audio.PlaySound(Constants.QUEEN_THROW_ATTACK_SOUND);
  }
  Disable() {
    this.visible = false;
    this.isEnabled = false;
  }
  Update() {
    if (!this.isEnabled) {
      return;
    }
    this.x += (-this.scaleX * Constants.QUEEN_THROW_MOVING_SPEED);
  }
}

class QueenStone extends Sprite {
  isEnabled = false;
  _attack = false;
  constructor(audio) {
    super("QueenStone");
    this.visible = false;
    this.defaultAnimation = new Motion(this, 1, 1, true);
    this.exploseAnimation = new Motion(this, 2, this.frameCount, false);
    this.audio = audio;
  }
  Enable(x, y) {
    this.pose(1);
    this.defaultAnimation.Reset();
    this.exploseAnimation.Reset();
    this.x = x;
    this.y = y;
    this.visible = true;
    this._attack = true;
    this.isEnabled = true;
    this.audio.PlaySound(Constants.STONE_CRASH_SOUND);
  }
  Disable() {
    this.visible = false;
    this.isEnabled = false;
  }
  Update() {
    if (!this.isEnabled) {
      return;
    }
    if (this.y < Constants.GROUND_POSITION) {
      if ((this.y + Constants.QUEEN_STONE_DROPPING_SPEED) > Constants.GROUND_POSITION) {
        this.y = Constants.GROUND_POSITION;
      } else {
        this.y += Constants.QUEEN_STONE_DROPPING_SPEED;
        this.defaultAnimation.Play();
        return;
      }
    }
    this._attack = false;
    if (!this.exploseAnimation.Finished) {
      this.exploseAnimation.Play();
    } else {
      this.Disable();
    }
  }
  get Attack() {
    return this._attack;
  }
  SetAttack(attack) {
    this._attack = attack;
  }
}

class HandBall extends Sprite {
  isEnabled = false;
  vy = 0;
  constructor() {
    super("HandBall");
    this.visible = false;
  }
  Enable(facing, x, y) {
    this.scaleX = facing;
    this.x = x;
    this.y = y;
    this.vy = 0;
    this.visible = true;
    this.isEnabled = true;
  }
  Disable() {
    this.visible = false;
    this.isEnabled = false;
  }
  Update() {
    if (!this.isEnabled) {
      return;
    }
    this.vy += 1.5;
    this.x += (this.scaleX * Constants.HANDBALL_MOVING_SPEED);
    this.y += this.vy;
    if (this.y >= Constants.GROUND_POSITION) {
      this.Disable();
    }
  }
}

class EMBullet extends Sprite {
  autoPlay = true;
  isEnabled = false;
  constructor(audio) {
    super("EMBullet");
    this.visible = false;
    this.audio = audio;
  }
  Enable(facing, x, y) {
    this.scaleX = facing;
    this.x = x;
    this.y = y;
    this.visible = true;
    this.isEnabled = true;
    this.audio.PlaySound(Constants.GUN_SOUND);
  }
  Disable() {
    this.visible = false;
    this.isEnabled = false;
  }
  Update() {
    if (!this.isEnabled) {
      return;
    }
    this.x += (this.scaleX * Constants.BULLET_SPEED);
  }
}

class Bullet extends Sprite {
  _isEnabled = false;
  boomed = false;
  animationState = "default";
  constructor(audio) {
    super("Bullet");
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 2, true);
    this.laserAnimation = new Motion(this, 24, 25, true);
    this.laserBoomAnimation = new Motion(this, 26, 33, false);
    this.metalBoomAnimation = new Motion(this, 3, 7, false);
    this.bloodAnimation = new Motion(this, 8, 15, false);
    this.greenBloodAnimation = new Motion(this, 16, 23, false);
  }
  Boom(enemy) {
    this.boomed = true;
    if (this.animationState !== "laser") {
      if (((enemy instanceof ZombieKnight) || (enemy instanceof ZombieSoldier)) || (enemy instanceof ZombieHammer)) {
        this.animationState = "knight";
      } else {
        if (((enemy instanceof Mantis) || (enemy instanceof Scorpion)) || (enemy instanceof Queen)) {
          this.animationState = "greenBlood";
        } else {
          this.animationState = "blood";
        }
      }
    } else {
      this.animationState = "laserBoom";
    }
  }
  get IsEnabled() {
    return this._isEnabled;
  }
  get IsBoomed() {
    return this.boomed;
  }
  Enable(player, layer) {
    if (this._isEnabled) {
      return;
    }
    if (player instanceof BigLoser) {
      this.animationState = "laser";
      this.pose(24);
      this.audio.PlaySound(Constants.LASER_GUN_SOUND);
    } else {
      this.animationState = "default";
      this.pose(1);
      this.audio.PlaySound(Constants.GUN_SOUND);
    }
    this.x = player.FirePoint.x - layer.x;
    this.y = player.FirePoint.y;
    this.scaleX = player.GetScale;
    player.CompleteBulletRequest();
    layer.addChild(this);
    this._isEnabled = true;
    this.boomed = false;
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    this.metalBoomAnimation.Reset();
    this.bloodAnimation.Reset();
    this.greenBloodAnimation.Reset();
    this.defaultAnimation.Reset();
    this.laserBoomAnimation.Reset();
    layer.removeChild(this);
    this._isEnabled = false;
  }
  get activeAnimation() {
    switch (this.animationState) {
      case 'laser': return this.laserAnimation;
      case 'knight': return this.metalBoomAnimation;
      case 'blood': return this.bloodAnimation;
      case 'greenBlood': return this.greenBloodAnimation;
      case 'laserBoom': return this.laserBoomAnimation;
      default: return this.defaultAnimation;
    }
  }
  get ReadyToRemove() {
    return this.boomed && this.activeAnimation.Finished;
  }
  Update() {
    if (!this._isEnabled || this.ReadyToRemove) return;
    if (!this.boomed) this.x += this.scaleX * Constants.BULLET_SPEED;
    this.activeAnimation.Play();
  }
}

class Supply extends Sprite {
  autoPlay = true;
  constructor(clip) {
    super(clip);
    this._isEnabled = false;
  }
  get IsEnabled() {
    return this._isEnabled;
  }
  Enable(layer, x, y) {
    if (this._isEnabled) {
      return;
    }
    this.x = x;
    this.y = y - this.width;
    this._isEnabled = true;
    layer.addChild(this);
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    this._isEnabled = false;
    layer.removeChild(this);
  }
}

class MedicineSupply extends Supply {
  constructor() { super("MedicineSupply"); }
}
class BulletSupply extends Supply {
  constructor() { super("BulletSupply"); }
}

'use strict';
class Mercenary extends Fighter {
  _health = 0;
  _attack = 0;
  _isAttacking = false;
  _isAlive = true;
  _isHurting = false;
  _bulletRequest = false;
  _isEnabled = false;
  _bulletNum = 0;
  isJumping = false;
  originY = 0;
  vy = 0;
  g = 0;
  pushing = false;
  knifeAttacking = false;
  constructor(input, audio) {
    super("Mercenary");
    this._position = new Point();
    this._bodyRect = new Rectangle();
    this._attackRect = new Rectangle();
    this._firePoint = new Point();
    this.input = input;
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 14, true);
    this.walkingAnimation = new Motion(this, 52, 77, true);
    this.jumpAnimation = new Motion(this, 121, 136, false);
    this.hurtAnimation = new Motion(this, 39, 51, false);
    this.pushAnimation = new Motion(this, 15, 38, false);
    this.knifeAnimation = new Motion(this, 78, 120, false);
    this.dieAnimation = new Motion(this, 137, this.frameCount, false);
    this.vy = Constants.PLAYER_JUMP_FORCE;
    this.g = 10;
  }
  ResetHealth(health) {
    this.impact(health);
    if (this._health > health) {
      this.audio.StopSound(Constants.MERCENARY_ATTACK_SOUND);
      if (!this._isHurting && (this._health > 0)) {
        this.audio.PlaySound(Constants.MERCENARY_HURT_SOUND);
      }
      this.pushing = false;
      this.pushAnimation.Reset();
      if (!this.knifeAttacking) {
        this._isHurting = true;
      }
    }
    if ((this._health <= health) && (this._health > 0)) {
      this.audio.StopSound(Constants.FEEL_FRESH_SOUND);
      this.audio.PlaySound(Constants.FEEL_FRESH_SOUND);
    }
    this._health = Math.trunc(health);
    if (this._health < 0) {
      this._health = 0;
    }
    if (this._health > 10) {
      this._health = 10;
    }
  }
  ResetBullet(ammo) {
    if ((this._bulletNum <= ammo) && (this._health > 0)) {
      this.audio.StopSound(Constants.LETS_KILL_SOUND);
      this.audio.PlaySound(Constants.LETS_KILL_SOUND);
    }
    this._bulletNum = Math.trunc(ammo);
    if (this._bulletNum < 0) {
      this._bulletNum = 0;
    }
    if (this._bulletNum > Constants.MAX_BULLET_NUM) {
      this._bulletNum = Constants.MAX_BULLET_NUM;
    }
  }
  Update() {
    let busy;
    if (!this._isEnabled) {
      return;
    }
    if (this._health <= 0) {
      if (!this.dieAnimation.Finished) {
        this.audio.StopSound(Constants.MERCENARY_HEAVY_ATTACK_SOUND);
        this.knifeAttacking = false;
        this.pushing = false;
        this._isAttacking = false;
        this.dieAnimation.Play();
        this.y = this.originY;
      }
      return;
    }
    busy = (this.pushing || this.knifeAttacking) || this._isHurting;
    if ((!busy && this.input.ActionLeft) && !this.isJumping) {
      this.pushing = true;
      this.audio.PlaySound(Constants.MERCENARY_ATTACK_SOUND);
      this._attack = Constants.MERCENARY_LIGHT_ATTACK;
    }
    if ((!busy && this.input.ActionUp) && !this.isJumping) {
      this.knifeAttacking = true;
      this._attack = Constants.MERCENARY_HEAVY_ATTACK;
    }
    if ((!this.isJumping && this.input.ActionDown) && !busy) {
      this.isJumping = true;
    }
    if (this.input.TapActionRight && !busy) {
      if (this._bulletNum > 0) {
        this._bulletRequest = true;
      }
      this.defaultAnimation.Reset();
    }
    if (this.input.DirectionLeft && !busy) {
      if (!this.isJumping) {
        this.walkingAnimation.Play();
      }
      this.scaleX = -1;
      this._position.x -= Constants.MERCENARY_MOVING_SPEED;
      this.defaultAnimation.Reset();
    } else {
      if (this.input.DirectionRight && !busy) {
        if (!this.isJumping) {
          this.walkingAnimation.Play();
        }
        this.scaleX = 1;
        this._position.x += Constants.MERCENARY_MOVING_SPEED;
        this.defaultAnimation.Reset();
      } else {
        this.walkingAnimation.Reset();
        if (!this.isJumping && !busy) {
          this.defaultAnimation.Play();
        } else {
          this.defaultAnimation.Reset();
        }
      }
    }
    if (this.isJumping && !(this.vy === -(Constants.PLAYER_JUMP_FORCE - this.g))) {
      this.jumpAnimation.Play();
      this.vy = Math.trunc(this.vy - this.g);
      this._position.y = this._position.y - this.vy;
    } else {
      this.vy = Constants.PLAYER_JUMP_FORCE;
      this.isJumping = false;
      this._position.y = this.originY;
      this.jumpAnimation.Reset();
    }
    if (this.pushing && !this.pushAnimation.Finished) {
      this.pushAnimation.Play();
      if (this.currentFrame >= 21) {
        this._position.x += (this.scaleX * Constants.MERCENARY_MOVING_SPEED);
      }
    } else {
      this.pushing = false;
      this.pushAnimation.Reset();
    }
    if (this.knifeAttacking && !this.knifeAnimation.Finished) {
      this.knifeAnimation.Play();
      if ((this.currentFrame >= 78) && (this.currentFrame < 92)) {
        this._position.x += (this.scaleX * Constants.MERCENARY_MOVING_SPEED);
      }
    } else {
      this.knifeAttacking = false;
      this.knifeAnimation.Reset();
    }
    if (this._isHurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      this._position.x -= (this.scaleX * Constants.MERCENARY_MOVING_SPEED);
    } else {
      this._isHurting = false;
      this.hurtAnimation.Reset();
    }
    if (this.scaleX > 0) {
      this._bodyRect = new Rectangle(this._position.x - 57, this._position.y - this.height, 169, this.height);
    } else {
      this._bodyRect = new Rectangle(this._position.x - 112, this._position.y - this.height, 169, this.height);
    }
    this.x = this._position.x;
    this.y = this._position.y;
    this._firePoint.x = this._position.x + (this.scaleX * 175);
    this._firePoint.y = this._position.y - 166;
    if ((this.currentFrame === 29) || (this.currentFrame === 104)) {
      this._isAttacking = true;
      if ((this.scaleX > 0) && (this.currentFrame === 29)) {
        this._attackRect = new Rectangle(this._position.x + 39, this._position.y - 160, 96, 51);
      } else {
        if (this.currentFrame === 29) {
          this._attackRect = new Rectangle(this._position.x - 199, this._position.y - 160, 96, 51);
        }
      }
      if (this.currentFrame === 104) {
        this.audio.PlaySound(Constants.MERCENARY_HEAVY_ATTACK_SOUND);
      }
      if ((this.scaleX > 0) && (this.currentFrame === 104)) {
        this._attackRect = new Rectangle(this._position.x + 39, this._position.y - 223, 40, 92);
      } else {
        if (this.currentFrame === 104) {
          this._attackRect = new Rectangle(this._position.x - 79, this._position.y - 223, 40, 92);
        }
      }
    } else {
      this._isAttacking = false;
    }
  }
}

class RayCallaway extends Fighter {
  _health = 0;
  _attack = 0;
  _isAttacking = false;
  _isAlive = true;
  _isHurting = false;
  _bulletRequest = false;
  _isEnabled = false;
  _bulletNum = 0;
  isJumping = false;
  originY = 0;
  vy = 0;
  g = 0;
  pushing = false;
  knifeAttacking = false;
  constructor(input, audio) {
    super("RayCallaway");
    this._position = new Point();
    this._bodyRect = new Rectangle();
    this._attackRect = new Rectangle();
    this._firePoint = new Point();
    this.input = input;
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 21, true);
    this.walkingAnimation = new Motion(this, 39, 62, true);
    this.jumpAnimation = new Motion(this, 125, 140, false);
    this.hurtAnimation = new Motion(this, 22, 38, false);
    this.pushAnimation = new Motion(this, 63, 96, false);
    this.knifeAnimation = new Motion(this, 97, 124, false);
    this.dieAnimation = new Motion(this, 141, this.frameCount, false);
    this.vy = Constants.PLAYER_JUMP_FORCE;
    this.g = 10;
  }
  ResetHealth(health) {
    this.impact(health);
    if (this._health > health) {
      this.audio.StopSound(Constants.RAY_CALLAWAY_PUSH_SOUND);
      if (!this._isHurting && (this._health > 0)) {
        this.audio.PlaySound(Constants.RAY_CALLAWAY_HURT_SOUND);
      }
      this.pushing = false;
      this.pushAnimation.Reset();
      if (!this.knifeAttacking) {
        this._isHurting = true;
      }
    }
    if ((this._health <= health) && (this._health > 0)) {
      this.audio.StopSound(Constants.RAY_CALLAWY_SWEET_SOUND);
      this.audio.PlaySound(Constants.RAY_CALLAWY_SWEET_SOUND);
    }
    this._health = Math.trunc(health);
    if (this._health < 0) {
      this._health = 0;
    }
    if (this._health > 10) {
      this._health = 10;
    }
  }
  ResetBullet(ammo) {
    if ((this._bulletNum <= ammo) && (this._health > 0)) {
      this.audio.StopSound(Constants.RAY_CALLAWAY_LETS_KILL_SOME_MF_SOUND);
      this.audio.PlaySound(Constants.RAY_CALLAWAY_LETS_KILL_SOME_MF_SOUND);
    }
    this._bulletNum = Math.trunc(ammo);
    if (this._bulletNum < 0) {
      this._bulletNum = 0;
    }
    if (this._bulletNum > Constants.MAX_BULLET_NUM) {
      this._bulletNum = Constants.MAX_BULLET_NUM;
    }
  }
  Update() {
    let busy;
    if (!this._isEnabled) {
      return;
    }
    if (this._health <= 0) {
      if (!this.dieAnimation.Finished) {
        this.knifeAttacking = false;
        this.pushing = false;
        this._isAttacking = false;
        this.dieAnimation.Play();
        this.y = this.originY;
      }
      return;
    }
    busy = (this.pushing || this.knifeAttacking) || this._isHurting;
    if ((!busy && this.input.ActionLeft) && !this.isJumping) {
      this.pushing = true;
      this._attack = Constants.RAY_CALLAWAY_PUSH_ATTACK;
    }
    if ((!busy && this.input.ActionUp) && !this.isJumping) {
      this.knifeAttacking = true;
      this._attack = Constants.RAY_CALLAWAY_KNIFE_ATTACK;
    }
    if ((!this.isJumping && this.input.ActionDown) && !busy) {
      this.isJumping = true;
    }
    if (this.input.TapActionRight && !busy) {
      if (this._bulletNum > 0) {
        this._bulletRequest = true;
      }
      this.defaultAnimation.Reset();
    }
    if (this.input.DirectionLeft && !busy) {
      if (!this.isJumping) {
        this.walkingAnimation.Play();
      }
      this.scaleX = -1;
      this._position.x -= Constants.RAY_CALLAWAY_MOVING_SPEED;
      this.defaultAnimation.Reset();
    } else {
      if (this.input.DirectionRight && !busy) {
        if (!this.isJumping) {
          this.walkingAnimation.Play();
        }
        this.scaleX = 1;
        this._position.x += Constants.RAY_CALLAWAY_MOVING_SPEED;
        this.defaultAnimation.Reset();
      } else {
        this.walkingAnimation.Reset();
        if (!this.isJumping && !busy) {
          this.defaultAnimation.Play();
        } else {
          this.defaultAnimation.Reset();
        }
      }
    }
    if (this.isJumping && !(this.vy === -(Constants.PLAYER_JUMP_FORCE - this.g))) {
      this.jumpAnimation.Play();
      this.vy = Math.trunc(this.vy - this.g);
      this._position.y = this._position.y - this.vy;
    } else {
      this.vy = Constants.PLAYER_JUMP_FORCE;
      this.isJumping = false;
      this._position.y = this.originY;
      this.jumpAnimation.Reset();
    }
    if (this.pushing && !this.pushAnimation.Finished) {
      this.pushAnimation.Play();
      if (this.currentFrame === 84) {
        this.audio.PlaySound(Constants.RAY_CALLAWAY_PUSH_SOUND);
      }
    } else {
      this.pushing = false;
      this.pushAnimation.Reset();
    }
    if (this.knifeAttacking && !this.knifeAnimation.Finished) {
      this.knifeAnimation.Play();
      if (this.currentFrame >= 107) {
        this._position.x += (this.scaleX * Constants.RAY_CALLAWAY_MOVING_SPEED);
      }
      if (this.currentFrame === 115) {
        this.audio.PlaySound(Constants.RAY_CALLAWAY_KNIFE_SOUND);
      }
    } else {
      this.knifeAttacking = false;
      this.knifeAnimation.Reset();
    }
    if (this._isHurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      this._position.x -= (this.scaleX * Constants.RAY_CALLAWAY_MOVING_SPEED);
    } else {
      this._isHurting = false;
      this.hurtAnimation.Reset();
    }
    if (this.scaleX > 0) {
      this._bodyRect = new Rectangle(this._position.x - 50, this._position.y - this.height, 142, this.height);
    } else {
      this._bodyRect = new Rectangle(this._position.x - 92, this._position.y - this.height, 142, this.height);
    }
    this.x = this._position.x;
    this.y = this._position.y;
    this._firePoint.x = this._position.x + (this.scaleX * 181);
    this._firePoint.y = this._position.y - 171;
    if ((this.currentFrame === 85) || (this.currentFrame === 115)) {
      this._isAttacking = true;
      if ((this.scaleX > 0) && (this.currentFrame === 85)) {
        this._attackRect = new Rectangle(this._position.x + 54, this._position.y - 197, 93, 102);
      } else {
        if (this.currentFrame === 85) {
          this._attackRect = new Rectangle(this._position.x - 147, this._position.y - 197, 93, 102);
        }
      }
      if ((this.scaleX > 0) && (this.currentFrame === 115)) {
        this._attackRect = new Rectangle(this._position.x - 10, this._position.y - 257, 102, 119);
      } else {
        if (this.currentFrame === 115) {
          this._attackRect = new Rectangle(this._position.x - 92, this._position.y - 257, 102, 119);
        }
      }
    } else {
      this._isAttacking = false;
    }
  }
}

class BigLoser extends Fighter {
  _health = 0;
  _attack = 0;
  _isAttacking = false;
  _isAlive = true;
  _isHurting = false;
  _bulletRequest = false;
  _isEnabled = false;
  _bulletNum = 0;
  isJumping = false;
  originY = 0;
  vy = 0;
  g = 0;
  pushing = false;
  knifeAttacking = false;
  constructor(input, audio) {
    super("BigLoser");
    this._position = new Point();
    this._bodyRect = new Rectangle();
    this._attackRect = new Rectangle();
    this._firePoint = new Point();
    this.input = input;
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 21, true);
    this.walkingAnimation = new Motion(this, 22, 45, true);
    this.jumpAnimation = new Motion(this, 75, 90, false);
    this.hurtAnimation = new Motion(this, 91, 101, false);
    this.pushAnimation = new Motion(this, 46, 74, false);
    this.knifeAnimation = new Motion(this, 46, 74, false);
    this.dieAnimation = new Motion(this, 102, this.frameCount, false);
    this.vy = Constants.PLAYER_JUMP_FORCE;
    this.g = 10;
  }
  ResetHealth(health) {
    this.impact(health);
    if (this._health > health) {
      this.audio.StopSound(Constants.BIG_LOSER_ATTACK_SOUND);
      if ((!this._isHurting && (this._health > 0)) && ((this._health - health) > 0)) {
        this.audio.PlaySound(Constants.BIG_LOSER_HURT_SOUND);
      }
      this.pushing = false;
      this.knifeAttacking = false;
      this.pushAnimation.Reset();
      if (!this.knifeAttacking) {
        this._isHurting = true;
      }
    }
    if ((this._health <= health) && (this._health > 0)) {
      this.audio.StopSound(Constants.BIG_LOSER_CANT_BELIEVE_I_NEED_THIS_SOUND);
      this.audio.PlaySound(Constants.BIG_LOSER_CANT_BELIEVE_I_NEED_THIS_SOUND);
    }
    this._health = Math.trunc(health);
    if (this._health < 0) {
      this._health = 0;
    }
    if (this._health > 10) {
      this._health = 10;
    }
  }
  CompleteBulletRequest() {
    this._bulletRequest = false;
  }
  ResetBullet() {
    this.audio.StopSound(Constants.BIG_LOSER_TO_HEAVY_MAN_SOUND);
    this.audio.PlaySound(Constants.BIG_LOSER_TO_HEAVY_MAN_SOUND);
  }
  Update() {
    let busy;
    if (!this._isEnabled) {
      return;
    }
    if (this._health <= 0) {
      if (!this.dieAnimation.Finished) {
        this.audio.StopSound(Constants.BIG_LOSER_ATTACK_SOUND);
        if (this.currentFrame === 102) {
          this.audio.PlaySound(Constants.BIG_LOSER_I_HATE_WINNERS_SOUND);
        }
        this.knifeAttacking = false;
        this.pushing = false;
        this._isAttacking = false;
        this.dieAnimation.Play();
        this.y = this.originY;
      }
      return;
    }
    busy = (this.pushing || this.knifeAttacking) || this._isHurting;
    if ((!busy && this.input.ActionLeft) && !this.isJumping) {
      this.pushing = true;
      this.audio.PlaySound(Constants.BIG_LOSER_ATTACK_SOUND);
      this._attack = Constants.BIG_LOSER_ATTACK_VALUE;
    }
    if ((!busy && this.input.ActionUp) && !this.isJumping) {
      this.knifeAttacking = true;
      this.audio.PlaySound(Constants.BIG_LOSER_ATTACK_SOUND);
      this._attack = Constants.BIG_LOSER_ATTACK_VALUE;
    }
    if ((!this.isJumping && this.input.ActionDown) && !busy) {
      this.isJumping = true;
    }
    if (this.input.TapActionRight && !busy) {
      this._bulletRequest = true;
      this.defaultAnimation.Reset();
    }
    if (this.input.DirectionLeft && !busy) {
      if (!this.isJumping) {
        this.walkingAnimation.Play();
      }
      this.scaleX = -1;
      this._position.x -= Constants.BIG_LOSER_MOVING_SPEED;
      this.defaultAnimation.Reset();
    } else {
      if (this.input.DirectionRight && !busy) {
        if (!this.isJumping) {
          this.walkingAnimation.Play();
        }
        this.scaleX = 1;
        this._position.x += Constants.BIG_LOSER_MOVING_SPEED;
        this.defaultAnimation.Reset();
      } else {
        this.walkingAnimation.Reset();
        if (!this.isJumping && !busy) {
          this.defaultAnimation.Play();
        } else {
          this.defaultAnimation.Reset();
        }
      }
    }
    if (this.isJumping && !(this.vy === -(Constants.PLAYER_JUMP_FORCE - this.g))) {
      this.jumpAnimation.Play();
      this.vy = Math.trunc(this.vy - this.g);
      this._position.y = this._position.y - this.vy;
    } else {
      this.vy = Constants.PLAYER_JUMP_FORCE;
      this.isJumping = false;
      this._position.y = this.originY;
      this.jumpAnimation.Reset();
    }
    if (this.pushing && !this.pushAnimation.Finished) {
      this.pushAnimation.Play();
      if ((this.currentFrame >= 70) || ((this.currentFrame >= 56) && (this.currentFrame <= 58))) {
        this._position.x += (this.scaleX * Constants.BIG_LOSER_MOVING_SPEED);
      }
    } else {
      this.pushing = false;
      this.pushAnimation.Reset();
    }
    if (this.knifeAttacking && !this.knifeAnimation.Finished) {
      this.knifeAnimation.Play();
      if ((this.currentFrame >= 70) || ((this.currentFrame >= 56) && (this.currentFrame <= 58))) {
        this._position.x += (this.scaleX * Constants.BIG_LOSER_MOVING_SPEED);
      }
    } else {
      this.knifeAttacking = false;
      this.knifeAnimation.Reset();
    }
    if (this._isHurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      this._position.x -= (this.scaleX * Constants.MERCENARY_MOVING_SPEED);
    } else {
      this._isHurting = false;
      this.hurtAnimation.Reset();
    }
    if (this.scaleX > 0) {
      this._bodyRect = new Rectangle(this._position.x - 32, this._position.y - this.height, 115, this.height);
    } else {
      this._bodyRect = new Rectangle(this._position.x - 83, this._position.y - this.height, 115, this.height);
    }
    this.x = this._position.x;
    this.y = this._position.y;
    this._firePoint.x = this._position.x + (this.scaleX * 173);
    this._firePoint.y = this._position.y - 149;
    if (this.currentFrame === 64) {
      this._isAttacking = true;
      if (this.scaleX > 0) {
        this._attackRect = new Rectangle(this._position.x - 18, this._position.y - 113, 118, 118);
      } else {
        this._attackRect = new Rectangle(this._position.x - 100, this._position.y - 113, 118, 118);
      }
    } else {
      this._isAttacking = false;
    }
  }
}

class BigBrother extends Fighter {
  _health = 0;
  _attack = 0;
  _isAttacking = false;
  _isAlive = true;
  _isHurting = false;
  _bulletRequest = false;
  _isEnabled = false;
  _bulletNum = 0;
  isJumping = false;
  originY = 0;
  vy = 0;
  g = 0;
  pushing = false;
  knifeAttacking = false;
  spinning = false;
  canSpin = true;
  constructor(input, audio) {
    super("BigBrother");
    this._position = new Point();
    this._bodyRect = new Rectangle();
    this._attackRect = new Rectangle();
    this._firePoint = new Point();
    this.input = input;
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 16, true);
    this.walkingAnimation = new Motion(this, 17, 40, true);
    this.jumpAnimation = new Motion(this, 97, 112, false);
    this.hurtAnimation = new Motion(this, 113, 121, false);
    this.pushAnimation = new Motion(this, 57, 72, false);
    this.knifeAnimation = new Motion(this, 73, 96, false);
    this.spinAnimation = new Motion(this, 41, 56, true);
    this.dieAnimation = new Motion(this, 122, this.frameCount, false);
    this.vy = Constants.PLAYER_JUMP_FORCE;
    this.g = 10;
  }
  ResetHealth(health) {
    this.impact(health);
    if (this._health > health) {
      if (!this._isHurting && (this._health > 0)) {
        this.audio.PlaySound(Constants.BIG_BROTHER_HURT_SOUND);
      }
      this.pushing = false;
      this.pushAnimation.Reset();
      if (!this.knifeAttacking && !this.spinning) {
        this._isHurting = true;
      }
    }
    this._health = Math.trunc(health);
    if (this._health < 0) {
      this._health = 0;
    }
    if (this._health > 10) {
      this._health = 10;
    }
  }
  ResetBullet(ammo) {
    this._bulletNum = Math.trunc(ammo);
    if (this._bulletNum < 0) {
      this._bulletNum = 0;
    }
    if (this._bulletNum > Constants.MAX_BULLET_NUM) {
      this._bulletNum = Constants.MAX_BULLET_NUM;
    }
  }
  Update() {
    let busy;
    if (!this._isEnabled) {
      return;
    }
    if (this._health <= 0) {
      if (!this.dieAnimation.Finished) {
        this.knifeAttacking = false;
        this.pushing = false;
        this.spinning = false;
        this._isAttacking = false;
        this.dieAnimation.Play();
        this.y = this.originY;
      }
      return;
    }
    busy = (this.pushing || this.knifeAttacking) || this._isHurting;
    if ((!busy && this.input.ActionLeft) && !this.isJumping) {
      this.pushing = true;
      this._attack = Constants.BIG_BROTHER_LIGHT_ATTACK;
    }
    if ((!busy && this.input.ActionUp) && !this.isJumping) {
      this.knifeAttacking = true;
      this.audio.PlaySound(Constants.BIG_BROTHER_ATTACK_SOUND);
      this._attack = Constants.BIG_BROTHER_HEAVY_ATTACK;
    }
    if ((!this.isJumping && this.input.ActionDown) && !busy) {
      this.isJumping = true;
    }
    if (((this.input.ActionRight && !busy) && this.canSpin) && !this.isJumping) {
      this.spinning = true;
      this.spinAnimation.Play();
      this._attack = 0;
      this._attackRect = this._bodyRect;
      this._bulletNum -= 1;
      this._position.x += (this.scaleX * Constants.BIG_BROTHER_SPINNING_SPEED);
      if (this._bulletNum <= 0) {
        this._bulletNum = 0;
        this.canSpin = false;
      }
    } else {
      this.spinning = false;
      this.spinAnimation.Reset();
      if (this._bulletNum < Constants.MAX_BULLET_NUM) {
        this._bulletNum += 1;
      }
      if (this._bulletNum === Constants.MAX_BULLET_NUM) {
        this.canSpin = true;
      }
    }
    if ((this.input.DirectionLeft && !busy) && !this.spinning) {
      if (!this.isJumping) {
        this.walkingAnimation.Play();
      }
      this.scaleX = -1;
      this._position.x -= Constants.BIG_BROTHER_MOVING_SPEED;
      this.defaultAnimation.Reset();
    } else {
      if ((this.input.DirectionRight && !busy) && !this.spinning) {
        if (!this.isJumping) {
          this.walkingAnimation.Play();
        }
        this.scaleX = 1;
        this._position.x += Constants.BIG_BROTHER_MOVING_SPEED;
        this.defaultAnimation.Reset();
      } else {
        this.walkingAnimation.Reset();
        if ((!this.isJumping && !busy) && !this.spinning) {
          this.defaultAnimation.Play();
        } else {
          this.defaultAnimation.Reset();
        }
      }
    }
    if (this.isJumping && !(this.vy === -(Constants.PLAYER_JUMP_FORCE - this.g))) {
      this.jumpAnimation.Play();
      this.vy = Math.trunc(this.vy - this.g);
      this._position.y = this._position.y - this.vy;
    } else {
      this.vy = Constants.PLAYER_JUMP_FORCE;
      this.isJumping = false;
      this._position.y = this.originY;
      this.jumpAnimation.Reset();
    }
    if (this.pushing && !this.pushAnimation.Finished) {
      this.pushAnimation.Play();
      if ((this.currentFrame >= 57) && (this.currentFrame <= 64)) {
        this._position.x += (this.scaleX * Constants.BIG_BROTHER_MOVING_SPEED);
      }
    } else {
      this.pushing = false;
      this.pushAnimation.Reset();
    }
    if (this.knifeAttacking && !this.knifeAnimation.Finished) {
      this.knifeAnimation.Play();
      if ((this.currentFrame >= 73) && (this.currentFrame < 85)) {
        this._position.x += (this.scaleX * Constants.MERCENARY_MOVING_SPEED);
      }
    } else {
      this.knifeAttacking = false;
      this.knifeAnimation.Reset();
    }
    if (this._isHurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      this._position.x -= (this.scaleX * Constants.BIG_BROTHER_MOVING_SPEED);
    } else {
      this._isHurting = false;
      this.hurtAnimation.Reset();
    }
    if (this.scaleX > 0) {
      this._bodyRect = new Rectangle(this._position.x - 36, this._position.y - this.height, 110, this.height);
    } else {
      this._bodyRect = new Rectangle(this._position.x - 74, this._position.y - this.height, 110, this.height);
    }
    this.x = this._position.x;
    this.y = this._position.y;
    this._firePoint.x = this._position.x + (this.scaleX * 175);
    this._firePoint.y = this._position.y - 166;
    if ((this.currentFrame === 68) || (this.currentFrame === 85)) {
      this._isAttacking = true;
      this.audio.PlaySound(Constants.SWORD_SOUND);
      if ((this.scaleX > 0) && (this.currentFrame === 68)) {
        this._attackRect = new Rectangle(this._position.x - 2, this._position.y - 282, 94, 115);
      } else {
        if (this.currentFrame === 68) {
          this._attackRect = new Rectangle(this._position.x - 92, this._position.y - 282, 94, 115);
        }
      }
      if ((this.scaleX > 0) && (this.currentFrame === 85)) {
        this._attackRect = new Rectangle(this._position.x + 57, this._position.y - 175, 123, 131);
      } else {
        if (this.currentFrame === 85) {
          this._attackRect = new Rectangle(this._position.x - 180, this._position.y - 175, 123, 131);
        }
      }
    } else {
      this._isAttacking = false;
    }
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
    this.spinning = false;
    this.isJumping = false;
    this.scaleX = 1;
  }
}

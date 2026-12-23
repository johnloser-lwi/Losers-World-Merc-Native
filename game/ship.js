'use strict';
class AlienFighter extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = true;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("AlienFighter");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 16, true);
    this.walkAnimation = new Motion(this, 17, 36, true);
    this.attackAnimation = new Motion(this, 37, 57, false);
    this.hurtAnimation = new Motion(this, 58, 65, false);
    this.dieAnimation = new Motion(this, 66, this.frameCount, false);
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
    layer.addChild(this);
    this._isEnabled = true;
    this.hurting = false;
    this.attacking = false;
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.attackAnimation.Reset();
    this._isEnabled = false;
    this.hurting = false;
    this.attacking = false;
  }
  ResetHealth(health) {
    this.impact(health);
    this._health = Math.trunc(health);
    if (this.playSound) {
      this.audio.PlaySound(Constants.BLOOD_SOUND);
    }
    this.activated = true;
  }
  Update(player, layer) {
    let distance, busy;
    if (!this._isEnabled) {
      return;
    }
    if (this.currentFrame === 51) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 54) + layer.x, this._position.y - 134, 66, 87);
      } else {
        this.attackRect = new Rectangle((this._position.x - 120) + layer.x, this._position.y - 175, 66, 87);
      }
      this.audio.PlaySound(Constants.SWORD_SOUND);
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.ALIEN_FIGHTER_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 41) + layer.x, this._position.y - this.height, 106, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 65) + layer.x, this._position.y - this.height, 106, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.hurting = true;
      this.attacking = false;
      this.attackAnimation.Reset();
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.ALIEN_FIGHTER_MOVING_SPEED) * 10);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if (((distance < 1000) && (this._health > 0)) && !(player instanceof BigBrother)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (!busy && (distance <= 200)) {
          this.attacking = true;
          this.walkAnimation.Reset();
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.walkAnimation.Reset();
      this.attackAnimation.Reset();
      this.PositionSet(layer);
      return;
    }
    if (busy) {
      this.AnimationSet(layer);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.attackAnimation.Reset();
      this._position.x += (this.forward * Constants.ALIEN_FIGHTER_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      this.attacking = false;
      this.hurting = false;
      this.dieAnimation.Play();
      layer.setChildIndex(this, 0);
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
    if (this.attacking && !this.attackAnimation.Finished) {
      this.attackAnimation.Play();
      return;
    }
    if (this.attacking) {
      this.attackAnimation.Reset();
      this.attacking = false;
      return;
    }
  }
}

class EMercenary extends Enemy {
  _isEnabled = false;
  _health = 0;
  isAttacking = false;
  attacking = false;
  heavyAttacking = false;
  hurting = false;
  activated = false;
  playSound = false;
  constructor(audio) {
    super("EMercenary");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 14, true);
    this.walkAnimation = new Motion(this, 52, 77, true);
    this.hurtAnimation = new Motion(this, 39, 51, false);
    this.attackAnimation = new Motion(this, 15, 38, false);
    this.heavyAttackAnimation = new Motion(this, 78, 120, false);
    this.dieAnimation = new Motion(this, 137, this.frameCount, false);
    this.bullet = new EMBullet(this.audio);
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
    this.activated = false;
    layer.addChild(this);
    layer.addChild(this.bullet);
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    layer.removeChild(this.bullet);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.attackAnimation.Reset();
    this.heavyAttackAnimation.Reset();
    this.hurtAnimation.Reset();
    this._isEnabled = false;
    this.attacking = false;
    this.heavyAttacking = false;
    this.hurting = false;
    this.bullet.Disable();
  }
  ResetHealth(health) {
    this.impact(health);
    this._health = Math.trunc(health);
    if (this.playSound) {
      this.audio.PlaySound(Constants.BLOOD_SOUND);
    }
    this.activated = true;
  }
  Update(player, layer) {
    let chance, distance, busy, choice, damage;
    damage = 0;
    if (!this._isEnabled) {
      return;
    }
    if (player.BodyRect.intersects(this.bullet.getRect()) && this.bullet.visible) {
      this.bullet.Disable();
      player.ResetHealth(player.GetHealth - 1);
      player.SetScale(-this.bullet.scaleX);
    }
    this.bullet.Update();
    if (((this.bullet.x + layer.x) >= Constants.STAGE_WIDTH) || ((this.bullet.x + layer.x) < 0)) {
      this.bullet.Disable();
    }
    if ((this.currentFrame === 29) || (this.currentFrame === 104)) {
      this.isAttacking = true;
      if ((this.scaleX > 0) && (this.currentFrame === 29)) {
        this.attackRect = new Rectangle((this._position.x + 39) + layer.x, this._position.y - 160, 96, 51);
      } else {
        if (this.currentFrame === 29) {
          this.attackRect = new Rectangle((this._position.x - 199) + layer.x, this._position.y - 160, 96, 51);
        }
      }
      if ((this.scaleX > 0) && (this.currentFrame === 104)) {
        this.attackRect = new Rectangle((this._position.x + 39) + layer.x, this._position.y - 223, 40, 92);
      } else {
        if (this.currentFrame === 104) {
          this.attackRect = new Rectangle((this._position.x - 79) + layer.x, this._position.y - 223, 40, 92);
        }
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        damage = 0;
        if (this.currentFrame === 29) {
          damage = Constants.MERCENARY_LIGHT_ATTACK;
        }
        if (this.currentFrame === 104) {
          damage = Constants.MERCENARY_HEAVY_ATTACK;
        }
        player.ResetHealth(player.GetHealth - damage);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 57) + layer.x, this._position.y - this.height, 169, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 112) + layer.x, this._position.y - this.height, 169, this.height);
    }
    chance = Math.random();
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = ((this.hurting || this.attacking) || this.heavyAttacking) || (this._health <= 0);
    choice = Math.random();
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      if (!this.heavyAttacking) {
        this.hurting = true;
      }
      this.attacking = false;
      this.attackAnimation.Reset();
      this.hurtAnimation.Reset();
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.MERCENARY_MOVING_SPEED) * 10);
      this.audio.StopSound(Constants.MERCENARY_HEAVY_ATTACK_SOUND);
      this.audio.StopSound(Constants.MERCENARY_ATTACK_SOUND);
      this.audio.StopSound(Constants.MERCENARY_HURT_SOUND);
      this.audio.PlaySound(Constants.MERCENARY_HURT_SOUND);
      this.ResetHealth(this._health - player.GetAttack);
    }
    if (((distance < 1200) && (this._health > 0)) && !busy) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if ((chance > 0.7) && (distance < 300)) {
          this.attacking = true;
          this.heavyAttacking = false;
          this.hurting = false;
          this.audio.PlaySound(Constants.MERCENARY_ATTACK_SOUND);
          this.attackAnimation.Reset();
          this.heavyAttackAnimation.Reset();
          this.hurtAnimation.Reset();
          this.walkAnimation.Reset();
          this.defaultAnimation.Reset();
        } else {
          if ((chance > 0.6) && (distance < 400)) {
            this.attacking = false;
            this.heavyAttacking = true;
            this.hurting = false;
            this.attackAnimation.Reset();
            this.heavyAttackAnimation.Reset();
            this.hurtAnimation.Reset();
            this.walkAnimation.Reset();
            this.defaultAnimation.Reset();
          } else {
            if (((chance > 0.4) && (distance > 700)) && !this.bullet.visible) {
              this.bullet.Enable(this.scaleX, this._position.x + (this.scaleX * 175), this._position.y - 166);
            }
          }
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.attackAnimation.Reset();
      this.heavyAttackAnimation.Reset();
      this.hurtAnimation.Reset();
      this.walkAnimation.Reset();
      this.PositionSet(layer);
      return;
    }
    if (busy) {
      this.AnimationSet(layer);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.attackAnimation.Reset();
      this.heavyAttackAnimation.Reset();
      this.hurtAnimation.Reset();
      this.defaultAnimation.Reset();
      this._position.x += (this.forward * Constants.MERCENARY_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      if (this.currentFrame === 137) {
        this.audio.StopSound(Constants.MERCENARY_HURT_SOUND);
        this.audio.PlaySound(Constants.MERCENARY_HURT_SOUND);
      }
      this.attacking = false;
      this.heavyAttacking = false;
      this.hurting = false;
      this.dieAnimation.Play();
      layer.setChildIndex(this, 0);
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
    if (this.attacking && !this.attackAnimation.Finished) {
      this.attackAnimation.Play();
      if (this.currentFrame >= 21) {
        this._position.x += (this.forward * Constants.MERCENARY_MOVING_SPEED);
      }
      return;
    } else {
      if (this.attacking) {
        this.attackAnimation.Reset();
        this.attacking = false;
        return;
      }
    }
    if (this.heavyAttacking && !this.heavyAttackAnimation.Finished) {
      this.heavyAttackAnimation.Play();
      if ((this.currentFrame >= 78) && (this.currentFrame < 92)) {
        this._position.x += (this.forward * Constants.MERCENARY_MOVING_SPEED);
      }
      if (this.currentFrame === 104) {
        this.audio.PlaySound(Constants.MERCENARY_HEAVY_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.heavyAttacking) {
        this.heavyAttackAnimation.Reset();
        this.heavyAttacking = false;
        return;
      }
    }
  }
}

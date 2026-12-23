'use strict';
class Scorpion extends Enemy {
  authoredFacing = -1;
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  secondAttacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("Scorpion");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 12, true);
    this.walkAnimation = new Motion(this, 13, 30, true);
    this.attackAnimation = new Motion(this, 31, 59, false);
    this.secondAttackAnimation = new Motion(this, 60, 98, false);
    this.hurtAnimation = new Motion(this, 102, 111, false);
    this.dieAnimation = new Motion(this, 112, this.frameCount, false);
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
    this.activated = false;
    this.hurting = false;
    this.attacking = false;
    this.secondAttacking = false;
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.attackAnimation.Reset();
    this.secondAttackAnimation.Reset();
    this._isEnabled = false;
    this.activated = false;
    this.hurting = false;
    this.attacking = false;
    this.secondAttacking = false;
  }
  ResetHealth(health) {
    this.impact(health);
    this._health = Math.trunc(health);
    if (this.playSound) {
      this.audio.PlaySound(Constants.BLOOD_SOUND);
    }
    this.hurting = true;
    this.attacking = false;
    this.secondAttacking = false;
    this.attackAnimation.Reset();
    this.activated = true;
  }
  Update(player, layer) {
    let distance, busy, chance, damage;
    damage = 0;
    if (!this._isEnabled) {
      return;
    }
    if ((this.currentFrame === 51) || (this.currentFrame === 85)) {
      this.isAttacking = true;
      damage = 0;
      if ((this.scaleX > 0) && (this.currentFrame === 51)) {
        this.attackRect = new Rectangle((this._position.x - 134) + layer.x, this._position.y - 162, 105, 114);
        damage = Constants.SCORPION_CLAW_ATTACKING_VALUE;
      } else {
        if (this.currentFrame === 51) {
          this.attackRect = new Rectangle((this._position.x + 29) + layer.x, this._position.y - 162, 105, 114);
          damage = Constants.SCORPION_CLAW_ATTACKING_VALUE;
        }
      }
      if ((this.scaleX > 0) && (this.currentFrame === 85)) {
        this.attackRect = new Rectangle((this._position.x - 178) + layer.x, this._position.y - 110, 156, 149);
        damage = Constants.SCORPION_TAIL_ATTACKING_VALUE;
      } else {
        if (this.currentFrame === 85) {
          this.attackRect = new Rectangle((this._position.x + 16) + layer.x, this._position.y - 110, 156, 149);
          damage = Constants.SCORPION_TAIL_ATTACKING_VALUE;
        }
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - damage);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 86) + layer.x, this._position.y - this.height, 176, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 90) + layer.x, this._position.y - this.height, 176, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.SCORPION_MOVING_SPEED) * 10);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = ((this.hurting || this.attacking) || this.secondAttacking) || (this._health <= 0);
    chance = Math.random();
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (((!busy && (distance <= 200)) && distance) && (chance > 0.3)) {
          this.attacking = true;
          this.walkAnimation.Reset();
        } else {
          if (!busy && (distance <= 200)) {
            this.secondAttacking = true;
            this.walkAnimation.Reset();
          }
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.walkAnimation.Reset();
      this.attackAnimation.Reset();
      this.secondAttackAnimation.Reset();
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
      this.secondAttackAnimation.Reset();
      this._position.x += (this.forward * Constants.SCORPION_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      this.attacking = false;
      this.secondAttacking = false;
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
      if (this.currentFrame === 51) {
        this.audio.PlaySound(Constants.SCORPION_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.attacking) {
        this.attackAnimation.Reset();
        this.attacking = false;
        return;
      }
    }
    if (this.secondAttacking && !this.secondAttackAnimation.Finished) {
      this.secondAttackAnimation.Play();
      if (this.currentFrame === 85) {
        this.audio.PlaySound(Constants.SCORPION_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.secondAttacking) {
        this.secondAttackAnimation.Reset();
        this.secondAttacking = false;
        return;
      }
    }
  }
}

class Mantis extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("Mantis");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 18, true);
    this.walkAnimation = new Motion(this, 19, 54, true);
    this.attackAnimation = new Motion(this, 55, 84, false);
    this.hurtAnimation = new Motion(this, 85, 95, false);
    this.dieAnimation = new Motion(this, 96, this.frameCount, false);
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
    this.activated = false;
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
    this.activated = false;
    this.hurting = false;
    this.attacking = false;
  }
  ResetHealth(health) {
    this.impact(health);
    this._health = Math.trunc(health);
    if (this.playSound) {
      this.audio.PlaySound(Constants.BLOOD_SOUND);
    }
    this.hurting = true;
    this.attacking = false;
    this.attackAnimation.Reset();
    this.activated = true;
  }
  Update(player, layer) {
    let distance, busy;
    if (!this._isEnabled) {
      return;
    }
    if ((this.currentFrame === 67) || (this.currentFrame === 77)) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 78) + layer.x, this._position.y - 349, 129, 164);
      } else {
        this.attackRect = new Rectangle((this._position.x - 207) + layer.x, this._position.y - 349, 129, 164);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.MANTIS_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 74) + layer.x, this._position.y - this.height, 266, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 192) + layer.x, this._position.y - this.height, 266, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.MANTIS_MOVING_SPEED) * 10);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if ((!busy && (distance <= 200)) && distance) {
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
      this._position.x += (this.forward * Constants.MANTIS_MOVING_SPEED);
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
      if ((this.currentFrame === 67) || (this.currentFrame === 77)) {
        this.audio.PlaySound(Constants.MANTIS_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.attacking) {
        this.attackAnimation.Reset();
        this.attacking = false;
        return;
      }
    }
  }
}

class Queen extends Enemy {
  authoredFacing = -1;
  _isEnabled = false;
  _health = 0;
  activated = false;
  throwing = false;
  dropping = false;
  hurting = false;
  playSound = false;
  escaping = false;
  escapingRange = 0;
  constructor(audio) {
    super("Queen");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 27, true);
    this.dropAnimation = new Motion(this, 29, 69, false);
    this.throwAnimation = new Motion(this, 70, 123, false);
    this.hurtAnimation = new Motion(this, 124, 134, false);
    this.dieAnimation = new Motion(this, 135, this.frameCount, false);
    this.throwObject1 = new QueenThrow(this.audio);
    this.throwObject2 = new QueenThrow(this.audio);
    this.dropObject1 = new QueenStone(this.audio);
    this.dropObject2 = new QueenStone(this.audio);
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
    layer.addChild(this.throwObject1);
    layer.addChild(this.throwObject2);
    layer.addChild(this.dropObject1);
    layer.addChild(this.dropObject2);
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    layer.removeChild(this.throwObject1);
    layer.removeChild(this.throwObject2);
    layer.removeChild(this.dropObject1);
    layer.removeChild(this.dropObject2);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.dropAnimation.Reset();
    this.throwAnimation.Reset();
    this._isEnabled = false;
    this.throwing = false;
    this.dropping = false;
    this.hurting = false;
    this.escaping = false;
    this.hurting = false;
    this.throwObject1.Disable();
    this.throwObject2.Disable();
    this.dropObject1.Disable();
    this.dropObject2.Disable();
  }
  ResetHealth(health) {
    this.impact(health);
    this.audio.PlaySound(Constants.BLOOD_SOUND);
    this._health = Math.trunc(health);
  }
  Update(player, layer) {
    let busy, choice, distance, chance;
    chance = NaN;
    if (!this._isEnabled) {
      return;
    }
    if (player.BodyRect.intersects(this.throwObject1.getRect()) && this.throwObject1.visible) {
      this.throwObject1.Disable();
      player.ResetHealth(player.GetHealth - Constants.QUEEN_THROW_ATTACKING_VALUE);
    }
    if (player.BodyRect.intersects(this.throwObject2.getRect()) && this.throwObject2.visible) {
      this.throwObject2.Disable();
      player.ResetHealth(player.GetHealth - Constants.QUEEN_THROW_ATTACKING_VALUE);
    }
    if ((player.BodyRect.intersects(this.dropObject1.getRect()) && this.dropObject1.visible) && this.dropObject1.Attack) {
      this.dropObject1.SetAttack(false);
      player.ResetHealth(player.GetHealth - Constants.QUEEN_DROP_ATTACKING_VALUE);
    }
    if ((player.BodyRect.intersects(this.dropObject2.getRect()) && this.dropObject2.visible) && this.dropObject2.Attack) {
      this.dropObject2.SetAttack(false);
      player.ResetHealth(player.GetHealth - Constants.QUEEN_DROP_ATTACKING_VALUE);
    }
    if (this.currentFrame === 48) {
      this.dropObject1.Enable(player.GetPosition.x - layer.x, -this.dropObject1.height);
    }
    if (this.currentFrame === 63) {
      this.dropObject2.Enable(player.GetPosition.x - layer.x, -this.dropObject2.height);
    }
    if (this.currentFrame === 85) {
      this.throwObject1.Enable(this.scaleX, this._position.x - ((this.scaleX * this.width) / 2), this._position.y - 80);
    }
    if (this.currentFrame === 111) {
      this.throwObject2.Enable(this.scaleX, this._position.x - ((this.scaleX * this.width) / 2), this._position.y - 60);
    }
    this.throwObject1.Update();
    this.throwObject2.Update();
    this.dropObject1.Update();
    this.dropObject2.Update();
    if (((this.throwObject1.x + layer.x) >= Constants.STAGE_WIDTH) || ((this.throwObject1.x + layer.x) < 0)) {
      this.throwObject1.Disable();
    }
    if (((this.throwObject2.x + layer.x) >= Constants.STAGE_WIDTH) || ((this.throwObject2.x + layer.x) < 0)) {
      this.throwObject2.Disable();
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 187) + layer.x, this._position.y - this.height, 283, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 96) + layer.x, this._position.y - this.height, 283, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      if (((chance = Math.random()) > 0.5) || (this._health > 30)) {
        this.escapingRange = Constants.QUEEN_ESCAPING_RANGE;
        this.escaping = true;
        if ((this._position.x - Constants.QUEEN_ESCAPING_RANGE) < 0) {
          this.scaleX = -1;
        } else {
          if ((this._position.x + Constants.QUEEN_ESCAPING_RANGE) > Constants.SCENE_WIDTH) {
            this.scaleX = 1;
          } else {
            this.facePlayer(player, layer);
            this.scaleX = this.scaleX * -1;
          }
        }
        this.dropping = false;
        this.throwing = false;
      } else {
        this.hurting = true;
        this.dropping = false;
        this.throwing = false;
        this.facePlayer(player, layer);
        this._position.x -= ((this.forward * Constants.QUEEN_MOVING_SPEED) * 3);
      }
      this.audio.StopSound(Constants.QUEEN_ATTACK_SOUND);
      this.audio.PlaySound(Constants.QUEEN_HURT_SOUND);
      this.ResetHealth(this._health - player.GetAttack);
    }
    busy = (((this.hurting || this.dropping) || this.throwing) || this.escaping) || (this._health <= 0);
    choice = Math.random();
    if ((((distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)))) < 1200) && (this._health > 0)) && !busy) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (choice >= 0.8) {
          this.audio.PlaySound(Constants.QUEEN_ATTACK_SOUND);
          this.dropping = true;
          this.throwing = false;
          this.hurtAnimation.Reset();
          this.dropAnimation.Reset();
          this.throwAnimation.Reset();
          this.facePlayer(player, layer);
          return;
        }
        if (((choice > 0.5) && (distance > 600)) && (distance < 1000)) {
          this.throwing = true;
          this.dropping = false;
          this.facePlayer(player, layer);
          this.hurtAnimation.Reset();
          this.dropAnimation.Reset();
          this.throwAnimation.Reset();
          return;
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.hurtAnimation.Reset();
      this.dropAnimation.Reset();
      this.throwAnimation.Reset();
      this.PositionSet(layer);
      return;
    }
    if (busy) {
      this.AnimationSet(layer, player);
    } else {
      this.defaultAnimation.Play();
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer, player) {
    if (this._health <= 0) {
      this.throwing = false;
      this.dropping = false;
      this.escaping = false;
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
    if (this.escaping && (this.escapingRange > 0)) {
      this._position.x += (this.forward * Constants.QUEEN_MOVING_SPEED);
      this.escapingRange = Math.trunc(this.escapingRange - Constants.QUEEN_MOVING_SPEED);
      this.defaultAnimation.Play();
    } else {
      if (this.escaping) {
        this.escaping = false;
      }
    }
    if (this.dropping && !this.dropAnimation.Finished) {
      this.facePlayer(player, layer);
      this.dropAnimation.Play();
      return;
    }
    if (this.dropping) {
      this.dropAnimation.Reset();
      this.dropping = false;
      return;
    }
    if (this.throwing && !this.throwAnimation.Finished) {
      this.throwAnimation.Play();
      return;
    }
    if (this.throwing) {
      this.throwAnimation.Reset();
      this.throwing = false;
      return;
    }
  }
}

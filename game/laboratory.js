'use strict';
class BioMonkey extends Enemy {
  authoredFacing = -1;
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("BioMonkey");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 17, true);
    this.walkAnimation = new Motion(this, 18, 44, true);
    this.attackAnimation = new Motion(this, 45, 65, false);
    this.hurtAnimation = new Motion(this, 66, 76, false);
    this.dieAnimation = new Motion(this, 77, this.frameCount, false);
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
      this.audio.StopSound(Constants.BIO_MONKEY_ATTACK_SOUND);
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
    if (this.currentFrame === 62) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x - 191) + layer.x, this._position.y - 91, 100, 71);
      } else {
        this.attackRect = new Rectangle((this._position.x + 91) + layer.x, this._position.y - 91, 100, 71);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.BIO_MONKEY_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 118) + layer.x, this._position.y - this.height, 180, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 62) + layer.x, this._position.y - this.height, 180, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.BIO_MONKEY_MOVING_SPEED) * 20);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if ((!busy && (distance <= 300)) && (Math.random() > 0.7)) {
          this.attacking = true;
          this.audio.PlaySound(Constants.BIO_MONKEY_ATTACK_SOUND);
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
      this.AnimationSet(layer, player);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.attackAnimation.Reset();
      if (this.currentFrame >= 26) {
        this._position.x += (this.forward * Constants.BIO_MONKEY_MOVING_SPEED);
      }
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer, player) {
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
      this.facePlayer(player, layer);
      if ((layer.x + this._position.x) > player.GetPosition.x) {
        this._position.x -= Constants.BIO_MONKEY_MOVING_SPEED;
      } else {
        if ((layer.x + this._position.x) < player.GetPosition.x) {
          this._position.x += Constants.BIO_MONKEY_MOVING_SPEED;
        }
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

class BioFighter extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("BioFighter");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 16, true);
    this.walkAnimation = new Motion(this, 17, 39, true);
    this.attackAnimation = new Motion(this, 40, 71, false);
    this.hurtAnimation = new Motion(this, 72, 84, false);
    this.dieAnimation = new Motion(this, 85, this.frameCount, false);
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
    if (this.currentFrame === 57) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 51) + layer.x, this._position.y - 395, 97, 172);
      } else {
        this.attackRect = new Rectangle((this._position.x - 148) + layer.x, this._position.y - 395, 97, 172);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.BIO_FIGHTER_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 101) + layer.x, this._position.y - this.height, 217, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 116) + layer.x, this._position.y - this.height, 217, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.BIO_FIGHTER_MOVING_SPEED) * 10);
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
      this._position.x += (this.forward * Constants.BIO_FIGHTER_MOVING_SPEED);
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
      if (this.currentFrame === 57) {
        this.audio.PlaySound(Constants.BIO_FIGHTER_ATTACK_SOUND);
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

class Frankenstein extends Enemy {
  _isEnabled = false;
  _health = 0;
  isAttacking = false;
  fisting = false;
  hamming = false;
  swording = false;
  hurting = false;
  evasing = false;
  activated = false;
  playSound = false;
  playerAttackingFrame = 0;
  constructor(audio) {
    super("Frankenstein");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 15, true);
    this.walkAnimation = new Motion(this, 16, 39, true);
    this.fistAnimation = new Motion(this, 40, 80, false);
    this.hammerAnimation = new Motion(this, 81, 117, false);
    this.swordAnimation = new Motion(this, 118, 159, false);
    this.hurtAnimation = new Motion(this, 160, 172, false);
    this.evasingAnimation = new Motion(this, 173, 192, false);
    this.dieAnimation = new Motion(this, 193, this.frameCount, false);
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
    this.playerAttackingFrame = 0;
    layer.addChild(this);
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.fistAnimation.Reset();
    this.hammerAnimation.Reset();
    this.swordAnimation.Reset();
    this.hurtAnimation.Reset();
    this._isEnabled = false;
    this.fisting = false;
    this.hamming = false;
    this.swording = false;
    this.hurting = false;
    this.evasing = false;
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
    if (((((this.currentFrame === 54) || (this.currentFrame === 68)) || (this.currentFrame === 98)) || (this.currentFrame === 132)) || (this.currentFrame === 142)) {
      this.isAttacking = true;
      if ((this.currentFrame === 54) && (this.scaleX > 0)) {
        this.attackRect = new Rectangle((this._position.x + 54) + layer.x, this._position.y - 427, 107, 150);
      } else {
        if (this.currentFrame === 54) {
          this.attackRect = new Rectangle((this._position.x - 161) + layer.x, this._position.y - 427, 107, 150);
        }
      }
      if ((this.currentFrame === 68) && (this.scaleX > 0)) {
        this.attackRect = new Rectangle((this._position.x + 87) + layer.x, this._position.y - 375, 106, 150);
      } else {
        if (this.currentFrame === 68) {
          this.attackRect = new Rectangle((this._position.x - 193) + layer.x, this._position.y - 375, 106, 150);
        }
      }
      if ((this.currentFrame === 98) && (this.scaleX > 0)) {
        this.attackRect = new Rectangle((this._position.x + 118) + layer.x, this._position.y - 151, 200, 163);
      } else {
        if (this.currentFrame === 98) {
          this.attackRect = new Rectangle((this._position.x - 318) + layer.x, this._position.y - 151, 200, 163);
        }
      }
      if ((this.currentFrame === 132) && (this.scaleX > 0)) {
        this.attackRect = new Rectangle((this._position.x + 68) + layer.x, this._position.y - 402, 111, 180);
      } else {
        if (this.currentFrame === 132) {
          this.attackRect = new Rectangle((this._position.x - 179) + layer.x, this._position.y - 402, 111, 180);
        }
      }
      if ((this.currentFrame === 142) && (this.scaleX > 0)) {
        this.attackRect = new Rectangle((this._position.x + 53) + layer.x, this._position.y - 450, 92, 180);
      } else {
        if (this.currentFrame === 142) {
          this.attackRect = new Rectangle((this._position.x - 145) + layer.x, this._position.y - 450, 92, 180);
        }
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        damage = 0;
        if ((this.currentFrame === 54) || (this.currentFrame === 68)) {
          damage = Constants.FRANKENSTEIN_FIST_ATTACKING_VALUE;
        } else {
          if (this.currentFrame === 98) {
            damage = Constants.FRANKENSTEIN_HAMMER_ATTACKING_VALUE;
          } else {
            if ((this.currentFrame === 132) || (this.currentFrame === 142)) {
              damage = Constants.FRANKENSTEIN_SWORD_ATTACKING_VALUE;
            }
          }
        }
        player.ResetHealth(player.GetHealth - damage);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 62) + layer.x, this._position.y - this.height, 134, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 72) + layer.x, this._position.y - this.height, 134, this.height);
    }
    chance = Math.random();
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = ((((this.hurting || this.fisting) || this.hamming) || this.swording) || this.evasing) || (this._health <= 0);
    choice = Math.random();
    if (((chance > 0.7) && (player.currentFrame === (this.playerAttackingFrame - 12))) && (distance < 500)) {
      this.fistAnimation.Reset();
      this.hammerAnimation.Reset();
      this.swordAnimation.Reset();
      this.hurtAnimation.Reset();
      this.fisting = false;
      this.hamming = false;
      this.swording = false;
      this.evasing = true;
      this.facePlayer(player, layer);
    }
    if (((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) && !this.evasing) {
      this.hurting = true;
      this.evasing = false;
      this.fisting = false;
      this.hamming = false;
      this.swording = false;
      this.fistAnimation.Reset();
      this.hammerAnimation.Reset();
      this.swordAnimation.Reset();
      this.hurtAnimation.Reset();
      this.evasingAnimation.Reset();
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.FRANKENSTEIN_MOVING_SPEED) * 10);
      this.audio.StopSound(Constants.FRANKENSTEIN_HURT_SOUND);
      this.audio.StopSound(Constants.FRANKENSTEIN_DIE_WORD_SOUND);
      this.audio.StopSound(Constants.FRANKENSTEIN_ATTACK_SOUND);
      this.audio.PlaySound(Constants.FRANKENSTEIN_HURT_SOUND);
      this.ResetHealth(this._health - player.GetAttack);
      this.playerAttackingFrame = Math.trunc(player.currentFrame);
    }
    if (((distance < 1200) && (this._health > 0)) && !busy) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (((chance >= 0.8) && (distance < 300)) || ((player.GetPosition.y < Constants.GROUND_POSITION) && (distance < 300))) {
          this.fisting = true;
          this.hamming = false;
          this.swording = false;
          this.evasing = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.fistAnimation.Reset();
          this.hammerAnimation.Reset();
          this.swordAnimation.Reset();
          this.hurtAnimation.Reset();
          return;
        }
        if ((chance > 0.6) && (distance < 400)) {
          this.hamming = true;
          this.fisting = false;
          this.swording = false;
          this.evasing = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.fistAnimation.Reset();
          this.hammerAnimation.Reset();
          this.swordAnimation.Reset();
          this.hurtAnimation.Reset();
          return;
        }
        if (((chance < 0.5) && (distance < 300)) && (this._health < 30)) {
          this.swording = true;
          this.fisting = false;
          this.hamming = false;
          this.evasing = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.fistAnimation.Reset();
          this.hammerAnimation.Reset();
          this.swordAnimation.Reset();
          this.hurtAnimation.Reset();
          this.audio.PlaySound(Constants.FRANKENSTEIN_DIE_WORD_SOUND);
          return;
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.walkAnimation.Reset();
      this.fistAnimation.Reset();
      this.hammerAnimation.Reset();
      this.swordAnimation.Reset();
      this.hurtAnimation.Reset();
      this.PositionSet(layer);
      return;
    }
    if (busy) {
      this.AnimationSet(layer);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.fistAnimation.Reset();
      this.hammerAnimation.Reset();
      this.swordAnimation.Reset();
      this.hurtAnimation.Reset();
      this._position.x += (this.forward * Constants.FRANKENSTEIN_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      if (this.currentFrame === 193) {
        this.audio.StopSound(Constants.FRANKENSTEIN_HURT_SOUND);
        this.audio.PlaySound(Constants.FRANKENSTEIN_HURT_SOUND);
      }
      this.fisting = false;
      this.hamming = false;
      this.swording = false;
      this.evasing = false;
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
    if (this.fisting && !this.fistAnimation.Finished) {
      this.fistAnimation.Play();
      if ((this.currentFrame === 54) || (this.currentFrame === 68)) {
        this.audio.PlaySound(Constants.FRANKENSTEIN_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.fisting) {
        this.fistAnimation.Reset();
        this.fisting = false;
        return;
      }
    }
    if (this.hamming && !this.hammerAnimation.Finished) {
      this.hammerAnimation.Play();
      if (this.currentFrame === 98) {
        this.audio.PlaySound(Constants.ZOMBIE_SOLDIER_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.hamming) {
        this.hammerAnimation.Reset();
        this.hamming = false;
        return;
      }
    }
    if (this.swording && !this.swordAnimation.Finished) {
      this.swordAnimation.Play();
      if ((this.currentFrame === 132) || (this.currentFrame === 142)) {
        this.audio.PlaySound(Constants.MANTIS_ATTACK_SOUND);
      }
      return;
    } else {
      if (this.swording) {
        this.swordAnimation.Reset();
        this.swording = false;
        return;
      }
    }
    if (this.evasing && !this.evasingAnimation.Finished) {
      this.evasingAnimation.Play();
      if (this.currentFrame >= 181) {
        this._position.x -= ((this.forward * Constants.FRANKENSTEIN_MOVING_SPEED) * 5);
      }
      if ((Math.random() > 0.5) && (this.currentFrame === 173)) {
        this.audio.PlaySound(Constants.FRANKENSTEIN_I_KNOW_YOUR_MOVE_SOUND);
      } else {
        if (this.currentFrame === 173) {
          this.audio.PlaySound(Constants.FRANKENSTEIN_TO_SLOW_SOUND);
        }
      }
      return;
    } else {
      if (this.evasing) {
        this.evasingAnimation.Reset();
        this.evasing = false;
        return;
      }
    }
  }
}

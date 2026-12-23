'use strict';
class Zombie extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("Zombie");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 51, true);
    this.walkAnimation = new Motion(this, 52, 77, true);
    this.attackAnimation = new Motion(this, 78, 122, false);
    this.hurtAnimation = new Motion(this, 123, 137, false);
    this.dieAnimation = new Motion(this, 138, this.frameCount, false);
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
    if ((this.currentFrame === 101) || (this.currentFrame === 104)) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 67) + layer.x, this._position.y - 175, 80, 48);
      } else {
        this.attackRect = new Rectangle((this._position.x - 147) + layer.x, this._position.y - 175, 80, 48);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.ZOMBIE_ATTACK_VALUE);
        player.SetScale(-this.forward);
        this.attacking = false;
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 34) + layer.x, this._position.y - this.height, 117, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 84) + layer.x, this._position.y - this.height, 117, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.ZOMBIE_MOVING_SPEED) * 20);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (!busy && (distance <= 200)) {
          this.attacking = true;
          this.walkAnimation.Reset();
        } else {
          if ((!busy && (distance <= 400)) && (this._health < 5)) {
            this.attacking = true;
            this.walkAnimation.Reset();
          }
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
      this._position.x += (this.forward * Constants.ZOMBIE_MOVING_SPEED);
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
      if (this.playSound && (this.currentFrame === 94)) {
        this.audio.PlaySound(Constants.ZOMBIE_ATTACK_SOUND);
      }
      if (((this.currentFrame >= 111) && (this.currentFrame <= 122)) || ((this.currentFrame >= 90) && (this.currentFrame <= 96))) {
        this._position.x += ((this.forward * 2) * Constants.ZOMBIE_MOVING_SPEED);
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

class ZombieSoldier extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("ZombieSoldier");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 15, true);
    this.walkAnimation = new Motion(this, 16, 42, true);
    this.attackAnimation = new Motion(this, 43, 94, false);
    this.hurtAnimation = new Motion(this, 102, 150, false);
    this.dieAnimation = new Motion(this, 151, this.frameCount, false);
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
      this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_HIT_SOUND);
    }
    this.activated = true;
  }
  Update(player, layer) {
    let distance, busy;
    if (!this._isEnabled) {
      return;
    }
    if (((this.currentFrame === 61) || (this.currentFrame === 63)) || (this.currentFrame === 118)) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 111) + layer.x, this._position.y - 78, 187, 62);
      } else {
        this.attackRect = new Rectangle((this._position.x - 298) + layer.x, this._position.y - 78, 187, 62);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.ZOMBIE_SOLDIER_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
      if (this.playSound && !(this.currentFrame === 63)) {
        this.audio.PlaySound(Constants.ZOMBIE_SOLDIER_ATTACK_SOUND);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 51) + layer.x, this._position.y - this.height, 133, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 82) + layer.x, this._position.y - this.height, 133, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.hurting = true;
      this.attacking = false;
      this.hurtAnimation.Reset();
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.ZOMBIE_SOLDIER_MOVING_SPEED) * 10);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (!busy && (distance <= 300)) {
          this.facePlayer(player, layer);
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
      this.AnimationSet(layer, player);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.attackAnimation.Reset();
      this._position.x += (this.forward * Constants.ZOMBIE_SOLDIER_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer, player) {
    if (this._health <= 0) {
      this.attacking = false;
      this.hurting = false;
      this.dieAnimation.Play();
      if ((this.currentFrame === 160) || (this.currentFrame === 166)) {
        this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_HIT_SOUND);
      } else {
        if ((this.currentFrame === 189) || (this.currentFrame === 197)) {
          this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_WALK_SOUND);
        }
      }
      layer.setChildIndex(this, 0);
      return;
    }
    if (this.hurting && !this.hurtAnimation.Finished) {
      this.hurtAnimation.Play();
      if (this.currentFrame === 111) {
        this.facePlayer(player, layer);
      }
      if ((this.currentFrame === 115) || (this.currentFrame === 116)) {
        this._position.x += ((this.forward * 8) * Constants.ZOMBIE_SOLDIER_MOVING_SPEED);
      }
      return;
    } else {
      if (this.hurting) {
        this.hurtAnimation.Reset();
        this.hurting = false;
        return;
      }
    }
    if (this.attacking && !this.attackAnimation.Finished) {
      this.attackAnimation.Play();
      if ((this.currentFrame === 58) || (this.currentFrame === 59)) {
        this._position.x += ((this.forward * 8) * Constants.ZOMBIE_SOLDIER_MOVING_SPEED);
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

class ZombieHammer extends Enemy {
  _isEnabled = false;
  _health = 0;
  activated = false;
  isAttacking = false;
  attacking = false;
  hurting = false;
  playSound = false;
  constructor(audio) {
    super("ZombieHammer");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 12, true);
    this.walkAnimation = new Motion(this, 13, 36, true);
    this.attackAnimation = new Motion(this, 37, 74, false);
    this.hurtAnimation = new Motion(this, 75, 83, false);
    this.dieAnimation = new Motion(this, 84, this.frameCount, false);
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
      this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_HIT_SOUND);
    }
    this.activated = true;
  }
  Update(player, layer) {
    let distance, busy;
    if (!this._isEnabled) {
      return;
    }
    if ((this.currentFrame === 47) || (this.currentFrame === 48)) {
      this.isAttacking = true;
      if (this.scaleX > 0) {
        this.attackRect = new Rectangle((this._position.x + 103) + layer.x, this._position.y - 242, 145, 240);
      } else {
        this.attackRect = new Rectangle((this._position.x - 248) + layer.x, this._position.y - 242, 145, 240);
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.ZOMBIE_HAMMER_ATTACKING_VALUE);
        player.SetScale(-this.forward);
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 37) + layer.x, this._position.y - this.height, 145, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 108) + layer.x, this._position.y - this.height, 145, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      this.hurting = true;
      this.attacking = false;
      this.facePlayer(player, layer);
      this._position.x -= ((this.forward * Constants.ZOMBIE_HAMMER_MOVING_SPEED) * 10);
      this.ResetHealth(this._health - player.GetAttack);
    }
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = (this.hurting || this.attacking) || (this._health <= 0);
    if ((distance < 1000) && (this._health > 0)) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if (!busy && (distance <= 200)) {
          this.facePlayer(player, layer);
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
      this.AnimationSet(layer, player);
    } else {
      this.facePlayer(player, layer);
      this.walkAnimation.Play();
      this.defaultAnimation.Reset();
      this.attackAnimation.Reset();
      this._position.x += (this.forward * Constants.ZOMBIE_HAMMER_MOVING_SPEED);
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      this.attacking = false;
      this.hurting = false;
      this.dieAnimation.Play();
      if ((this.currentFrame === 92) || (this.currentFrame === 102)) {
        this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_HIT_SOUND);
      } else {
        if (this.currentFrame === 108) {
          this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_WALK_SOUND);
        }
      }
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
      if (this.currentFrame === 48) {
        this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_WALK_SOUND);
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

class ZombieKnight extends Enemy {
  authoredFacing = -1;
  _isEnabled = false;
  _health = 0;
  isAttacking = false;
  rushing = false;
  attacking = false;
  hurting = false;
  activated = false;
  rushRange = 0;
  playSound = false;
  constructor(audio) {
    super("ZombieKnight");
    this._position = new Point();
    this.bodyRect = new Rectangle();
    this.attackRect = new Rectangle();
    this.audio = audio;
    this.defaultAnimation = new Motion(this, 1, 101, true);
    this.walkAnimation = new Motion(this, 102, 167, true);
    this.attackAnimation = new Motion(this, 168, 211, false);
    this.rushAnimation = new Motion(this, 212, 339, false);
    this.hurtAnimation = new Motion(this, 340, 348, false);
    this.dieAnimation = new Motion(this, 349, this.frameCount, false);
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
  }
  Disable(layer) {
    if (!this._isEnabled) {
      return;
    }
    layer.removeChild(this);
    this.dieAnimation.Reset();
    this.hurtAnimation.Reset();
    this.attackAnimation.Reset();
    this.rushAnimation.Reset();
    this._isEnabled = false;
    this.attacking = false;
    this.rushing = false;
    this.hurting = false;
  }
  ResetHealth(health) {
    this.impact(health);
    this._health = Math.trunc(health);
    if (this.playSound) {
      this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_HIT_SOUND);
      if (this._health <= 0) {
        this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_DIE_SOUND);
      }
    }
    this.activated = true;
  }
  Update(player, layer) {
    let chance, distance, busy;
    if (!this._isEnabled) {
      return;
    }
    if ((this.currentFrame === 189) || ((this.currentFrame >= 253) && (this.currentFrame <= 335))) {
      this.isAttacking = true;
      if ((this.scaleX > 0) && (this.currentFrame === 189)) {
        this.attackRect = new Rectangle((this._position.x - 579) + layer.x, this._position.y - 254, 340, 128);
      } else {
        if (this.currentFrame === 189) {
          this.attackRect = new Rectangle((this._position.x + 249) + layer.x, this._position.y - 254, 340, 128);
        }
      }
      if ((this.scaleX > 0) && ((this.currentFrame >= 253) && (this.currentFrame <= 335))) {
        this.attackRect = new Rectangle((this._position.x - 380) + layer.x, this._position.y - 150, 160, 121);
      } else {
        if ((this.currentFrame >= 253) && (this.currentFrame <= 335)) {
          this.attackRect = new Rectangle((this._position.x + 220) + layer.x, this._position.y - 150, 160, 121);
        }
      }
      if ((this.attackRect.intersects(player.BodyRect) && this.isAttacking) && (player.GetHealth > 0)) {
        player.ResetHealth(player.GetHealth - Constants.ZOMBIE_KNIGHT_ATTACKING_VALUE);
        player.SetScale(-this.forward);
        this.rushing = false;
      }
    } else {
      this.isAttacking = false;
    }
    if (this.scaleX > 0) {
      this.bodyRect = new Rectangle((this._position.x - 195) + layer.x, this._position.y - this.height, 288, this.height);
    } else {
      this.bodyRect = new Rectangle((this._position.x - 100) + layer.x, this._position.y - this.height, 288, this.height);
    }
    if ((this.bodyRect.intersects(player.AttackRect) && player.IsAttacking) && (this._health > 0)) {
      if (!this.rushing) {
        this.hurting = true;
        this.attacking = false;
        this.attackAnimation.Reset();
        this.hurtAnimation.Reset();
        this.facePlayer(player, layer);
        this._position.x -= ((this.forward * Constants.ZOMBIE_KNIGHT_MOVING_SPEED) * 12);
      }
      this.ResetHealth(this._health - player.GetAttack);
    }
    chance = Math.random();
    distance = Math.trunc(Math.abs(player.GetPosition.x - (this._position.x + layer.x)));
    busy = ((this.hurting || this.attacking) || this.rushing) || (this._health <= 0);
    if (((distance < 1200) && (this._health > 0)) && !busy) {
      if (!this.activated) {
        this.activated = true;
      } else {
        if ((chance >= 0.8) && (this._health < 40)) {
          this.rushing = true;
          this.rushRange = 1000;
          this.attacking = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.attackAnimation.Reset();
          this.rushAnimation.Reset();
          this.hurtAnimation.Reset();
          return;
        }
        if ((chance > 0.6) && (distance > 800)) {
          this.rushRange = Math.trunc(distance);
          this.rushing = true;
          this.attacking = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.attackAnimation.Reset();
          this.rushAnimation.Reset();
          this.hurtAnimation.Reset();
          return;
        }
        if (distance < 400) {
          this.attacking = true;
          this.rushing = false;
          this.facePlayer(player, layer);
          this.defaultAnimation.Reset();
          this.walkAnimation.Reset();
          this.attackAnimation.Reset();
          this.rushAnimation.Reset();
          this.hurtAnimation.Reset();
          return;
        }
      }
    }
    if (!this.activated) {
      this.defaultAnimation.Play();
      this.walkAnimation.Reset();
      this.attackAnimation.Reset();
      this.rushAnimation.Reset();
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
      this.rushAnimation.Reset();
      if (((this.currentFrame >= 102) && (this.currentFrame <= 106)) || ((this.currentFrame >= 134) && (this.currentFrame <= 138))) {
        this._position.x += (this.forward * Constants.ZOMBIE_KNIGHT_MOVING_SPEED);
      }
    }
    this.PositionSet(layer);
  }
  AnimationSet(layer) {
    if (this._health <= 0) {
      this.attacking = false;
      this.hurting = false;
      this.rushing = false;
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
    if (this.rushing && !this.rushAnimation.Finished) {
      this.rushAnimation.Play();
      if ((this.currentFrame >= 253) && (this.currentFrame <= 335)) {
        this._position.x += ((this.forward * Constants.ZOMBIE_KNIGHT_MOVING_SPEED) * 4);
        this.rushRange = Math.trunc(this.rushRange - (Constants.ZOMBIE_KNIGHT_MOVING_SPEED * 4));
        if (this.rushRange <= 0) {
          this.rushAnimation.Reset();
          this.attackAnimation.Reset();
          this.walkAnimation.Play();
          this.rushing = false;
        }
      }
      if (this.currentFrame >= 336) {
        this._position.x += (this.forward * Constants.ZOMBIE_KNIGHT_MOVING_SPEED);
      }
      return;
    } else {
      if (this.rushing) {
        this.rushAnimation.Reset();
        this.rushing = false;
        return;
      }
    }
    if (this.attacking && !this.attackAnimation.Finished) {
      this.attackAnimation.Play();
      if (this.currentFrame >= 205) {
        this._position.x += (this.forward * Constants.ZOMBIE_KNIGHT_MOVING_SPEED);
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
  PositionSet(layer) {
    if (this._position.x < 200) {
      this._position.x = 200;
      this.rushing = false;
    }
    if (this._position.x > (Constants.SCENE_WIDTH - 200)) {
      this._position.x = Constants.SCENE_WIDTH - 200;
      this.rushing = false;
    }
    if (((this._position.x + layer.x) >= -400) && ((this._position.x + layer.x) <= (Constants.STAGE_WIDTH + 400))) {
      this.playSound = true;
    } else {
      this.playSound = false;
    }
    this.x = this._position.x;
    this.y = this._position.y;
    if (((((((((((this.currentFrame === 106) || (this.currentFrame === 138)) || (this.currentFrame === 173)) || (this.currentFrame === 220)) || (this.currentFrame === 253)) || (this.currentFrame === 267)) || (this.currentFrame === 281)) || (this.currentFrame === 295)) || (this.currentFrame === 309)) || (this.currentFrame === 323)) || (this.currentFrame === 241)) {
      if (this.playSound) {
        this.audio.PlaySound(Constants.ZOMBIE_KNIGHT_WALK_SOUND);
      }
    }
  }
}

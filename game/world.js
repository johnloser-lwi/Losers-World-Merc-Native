'use strict';
// This table and src/actors.js are the links between missions and actor code.
// The original event delays are in whole seconds. A full group retries its next spawn.
const fighters = {mercenary: Mercenary, rayCallaway: RayCallaway, bigLoser: BigLoser, bigBrother: BigBrother};
const {SMALL_MONSTER_TIMER: smallDelay, MID_MONSTER_TIMER: midDelay,
  LARGE_MONSTER_TIMER: largeDelay, BOSS_TIMER: bossDelay} = Constants;
const roster = {
  zombie: [Zombie, smallDelay], zombieSoldier: [ZombieSoldier, midDelay], zombieHammer: [ZombieHammer, midDelay],
  scorpion: [Scorpion, midDelay], mantis: [Mantis, largeDelay], bioFighter: [BioFighter, largeDelay],
  bioMonkey: [BioMonkey, midDelay], alienFighter: [AlienFighter, midDelay],
  zombieKnight: [ZombieKnight, bossDelay, 2], queen: [Queen, bossDelay, 2], frankenstein: [Frankenstein, bossDelay, 2],
  mercenary: [EMercenary, 0, 2], john: [John, bossDelay, 2], james: [James, bossDelay, 2], brant: [Brant, bossDelay, 2]
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

class Encounter {
  input = new Input();
  scene = new Layer();
  actors = new Layer();
  foreground = new Layer();
  enemies = [];
  shots = [];
  supplies = [];
  score = 10;
  ticks = 0;
  cursor = 0;
  delay = 0;
  done = false;
  constructor(mission, audio, signal) {
    this.mission = mission;
    this.signal = signal;
    this.audio = audio;
    this.events = mission.waves.flatMap(wave => [...wave, 'wait']);
    Constants.GROUND_POSITION = mission.scene === 'cave' ? 870 : 800;
    this.player = new fighters[mission.hero](this.input, audio);
    this.player.Enable(10, this.foreground, 0, Constants.GROUND_POSITION);
    for (let i = 0; i < Constants.MAX_BULLET_NUM / 2; i++) this.shots.push(new Bullet(audio));
    for (let i = 0; i < 5; i++) this.supplies.push(new MedicineSupply(), new BulletSupply());
  }
  spawnX(key) {
    const { SCENE_WIDTH: width, STAGE_WIDTH: view } = Constants;
    const left = -this.scene.x;
    if (key === 'mercenary') {
      return left + view + 400 <= width - 200 ? left + view + 400 : Math.max(200, left - 400);
    }
    let x = Math.random() * width;
    if (x >= left && x <= left + view) x += x + view > width ? -view : view;
    return x;
  }
  spawn(key, x = this.spawnX(key)) {
    const [Type, , limit = Constants.MAX_SINGLE_UNIT_MEMBER_NUM] = roster[key];
    let slot = 0;
    while (this.enemies.some(e => e instanceof Type && e.slot === slot)) slot++;
    if (slot >= limit) return false;
    const enemy = new Type(this.audio);
    enemy.Enable(LWM.healthFor(key, this.mission.health), this.actors, x, Constants.GROUND_POSITION);
    // Preserve V6's slot order for simultaneous attacks, without keeping idle actors in memory.
    const rank = Object.keys(roster).indexOf(key);
    enemy.slot = slot;
    enemy.order = (limit === 2 ? 256 : 0) + slot * 16 + rank;
    this.enemies.push(enemy);
    this.enemies.sort((a, b) => a.order - b.order);
    this.signal('spawn', key);
    return true;
  }
  timer() {
    if (this.player.ReadyToRemove || this.cursor > this.events.length) {
      const health = this.player.GetHealth, points = health + this.score;
      const grade = health <= 0 ? 'F' : points === 20 ? 'S' : points >= 15 ? 'A' :
        points >= 10 ? 'B' : points >= 5 ? 'C' : 'D';
      this.done = true;
      this.signal('result', {won: health > 0, grade, health});
      return;
    }
    if (this.player.GetHealth <= 0 || --this.delay > 0) return;
    const previous = this.events[this.cursor - 1];
    if (previous === 'wait' && this.enemies.length) return;
    if (previous && previous !== 'wait' && !this.spawn(previous)) return;
    const next = this.events[this.cursor++];
    this.delay = next && next !== 'wait' ? roster[next][1] : 0;
  }
  follow() {
    const pos = this.player.GetPosition;
    const width = Constants.STAGE_WIDTH, middle = width / 2;
    const end = width - Constants.SCENE_WIDTH;
    if ((pos.x >= middle && this.scene.x > end) || (pos.x <= middle && this.scene.x < 0)) {
      this.scene.x = clamp(this.scene.x + middle - pos.x, end, 0);
      pos.x = middle;
    }
    pos.x = clamp(pos.x, 80, width - 80);
    this.actors.x = this.scene.x;
  }
  bullets() {
    if (this.player.BulletRequest) this.shots.find(b => !b.IsEnabled)?.Enable(this.player, this.scene);
    for (const shot of this.shots) {
      if (!shot.IsEnabled) continue;
      shot.Update();
      const x = shot.x + this.scene.x;
      if (x <= 0 || x >= Constants.STAGE_WIDTH || shot.ReadyToRemove) shot.Disable(this.scene);
    }
  }
  drop(position) {
    const roll = Math.random();
    if (roll > .5) return;
    const Type = this.player.GetHealth <= 4 ? MedicineSupply : roll <= .3 ? BulletSupply : null;
    if (Type) this.supplies.find(s => s instanceof Type && !s.IsEnabled)?.Enable(this.actors, position.x, position.y);
  }
  collect() {
    const p = this.player;
    if (p.GetHealth <= 0) return;
    for (const item of this.supplies) {
      if (!item.IsEnabled || !item.getRect().intersects(p.BodyRect)) continue;
      if (item instanceof MedicineSupply) {
        p.ResetHealth(p.GetHealth + 3);
        this.score -= 5;
      } else p.ResetBullet(p.GetBulletNum + 5);
      item.Disable(this.actors);
    }
  }
  opponents() {
    for (const enemy of this.enemies) {
      enemy.Update(this.player, this.actors);
      if (enemy.ReadyToRemove) {
        this.drop(enemy.GetPosition);
        enemy.Disable(this.actors);
        this.signal('remaining', this.enemies.filter(e => e.IsEnable).length);
        continue;
      }
      for (const shot of this.shots) {
        if (enemy.GetHealth <= 0 || !shot.IsEnabled || shot.IsBoomed) continue;
        if (shot.getRect().intersects(enemy.BodyRect)) {
          enemy.ResetHealth(enemy.GetHealth - this.player.GetBulletAttack);
          shot.Boom(enemy);
        }
      }
      // V6 pushes nearby enemies apart by half the minimum separation each.
      if (enemy.GetHealth <= 0) continue;
      for (const other of this.enemies) {
        if (other === enemy || other.GetHealth <= 0 || other instanceof HandballPlayer) continue;
        const dx = enemy.GetPosition.x - other.GetPosition.x;
        if (Math.abs(dx) >= 40) continue;
        const shift = dx > 0 ? 20 : -20;
        enemy.GetPosition.x += shift;
        other.GetPosition.x -= shift;
      }
    }
    this.enemies = this.enemies.filter(e => e.IsEnable);
  }
  step() {
    if (this.done) return;
    this.ticks++;
    this.audio.tick();
    for (const layer of [this.scene, this.actors, this.foreground]) {
      for (const sprite of layer.children) sprite.tick();
    }
    this.player.Update();
    this.input.TapActionRight = false;
    this.follow();
    this.bullets();
    this.opponents();
    this.collect();
    if (this.ticks % Constants.FRAME_RATE === 0) this.timer();
  }
}

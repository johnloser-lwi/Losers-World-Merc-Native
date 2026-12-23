'use strict';
// Classic scripts also load from an extracted local folder. Only the chosen arena is resident.
const Assets = (() => {
  const jobs = new Map();
  function bytes(base64) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(base64);
    const raw = atob(base64), data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
    return data;
  }
  function bank(key, file) {
    if (jobs.has(key)) return jobs.get(key);
    const job = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = file;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => { script.remove(); reject(Error('Cannot read ' + file)); };
      document.head.appendChild(script);
    }).then(async () => {
      const binary = bytes(LWM.packed[key]);
      delete LWM.packed[key];
      const stream = new Blob([binary]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).json();
    }).catch(error => { jobs.delete(key); throw error; });
    jobs.set(key, job);
    return job;
  }
  async function image(src) {
    const picture = new Image();
    picture.src = src;
    await picture.decode();
    return picture;
  }
  async function arena(scene) {
    const dir = 'art/arenas/';
    const layers = {
      forest: ['forest-near.webp', 'forest-trees.webp', 0, 603, .78],
      space: ['space.svg', 'stars.jpg', 124, 516, .80],
      court: ['court.svg']
    };
    const [foreground, backdrop, top, height, speed] = layers[scene] || [scene + '.jpg'];
    const [front, far] = await Promise.all([
      image(dir + foreground), backdrop ? image(dir + backdrop) : null
    ]);
    return { front, far, top, height, speed };
  }
  async function drawings() {
    const [poses, parts, impacts] = await Promise.all([
      bank('poses', 'art/poses.js'), bank('parts', 'art/parts.js'), bank('impacts', 'art/impacts.js')
    ]);
    const hud = {}, textures = {}, paths = {};
    const names = ['pad','handle','watch','bulletstrip','merc-icon','ray-icon','bigloser-icon','bigbro-icon','life'];
    await Promise.all([
      ...names.map(async name => {
        hud[name] = await image('art/hud/' + name + (name === 'life' ? '.jpg' : '.svg'));
      }),
      ...Object.entries(parts).map(async ([id, png]) => {
        textures[id] = await image('data:image/png;base64,' + png);
      })
    ]);
    for (const [id, group] of Object.entries(impacts)) {
      if (id !== 'hands') paths[id] = group.map(([color, width, d]) => [color, width, new Path2D(d)]);
    }
    jobs.delete('parts');
    jobs.delete('impacts');
    jobs.delete('poses');
    return LWM.art = {poses, textures, paths, hands: impacts.hands, hud};
  }
  let common;
  function load() {
    return common ??= drawings().catch(e => { common = null; throw e; });
  }
  return { load, arena, bank, bytes };
})();

// Phones add two rules that computers do not have.
// iPhones mute Web Audio with the ring/silent switch unless the page asks for media playback.
// A phone can also hold or interrupt sound outside a tap, so each tap wakes whatever should be playing.
const Speaker = {
  outputs: [],
  media(on) {
    if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'ambient';
  },
  open(wanted = () => true) {
    const context = new AudioContext();
    this.outputs.push({context, wanted});
    return context;
  },
  wake() {
    for (const {context, wanted} of this.outputs) {
      if (context.state !== 'running' && wanted()) context.resume().catch(() => {});
    }
  }
};
for (const type of ['touchend','click','keydown']) {
  window.addEventListener(type, () => Speaker.wake(), {capture: true, passive: true});
}

// The cleaned mono masters are decoded once, at their original sample rates.
class Mixer {
  channels = new Map();
  active = new Set();
  started = new Set();
  playing = false;
  async prepare(level) {
    if (!window.AudioContext) return;
    if (!this.context) {
      this.context = Speaker.open(() => this.playing);
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
    }
    this.volume(level);
    this.resume();
    if (this.sounds) return;
    const data = await Assets.bank('audio','audio/bank.js');
    this.sounds = data.map(([, rate, raw]) => {
      const ints = new Int16Array(Assets.bytes(raw).buffer);
      const buffer = this.context.createBuffer(1, ints.length, rate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = ints[i] / 32768;
      return buffer;
    });
    data.length = 0;
  }
  tick() { this.started.clear(); }
  volume(level) {
    Speaker.media(level > 0);
    if (this.master) this.master.gain.setTargetAtTime(level * .55, this.context.currentTime, .01);
  }
  PlaySound(id) {
    if (!this.sounds?.[id] || this.started.has(id)) return;
    this.started.add(id);
    const voice = this.context.createBufferSource();
    voice.buffer = this.sounds[id];
    voice.connect(this.master);
    voice.onended = () => {
      if (this.channels.get(id) === voice) this.channels.delete(id);
      this.active.delete(voice);
      voice.disconnect();
    };
    this.channels.set(id, voice);
    this.active.add(voice);
    voice.start();
  }
  StopSound(id) {
    this.channels.get(id)?.stop();
    this.channels.delete(id);
    this.started.delete(id);
  }
  pause() { this.playing = false; this.context?.suspend(); }
  resume() { this.playing = true; this.context?.resume().catch(() => {}); }
  stop() {
    for (const voice of this.active) voice.stop();
    this.active.clear();
    this.channels.clear();
    this.started.clear();
  }
}

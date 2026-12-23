'use strict';
(() => {
  const mixer = new Mixer();
  const tick = 1000 / Constants.FRAME_RATE;
  let id = 0, active, pending = 0;

  function loop(now) {
    const state = active;
    if (!state || state.paused) return;
    state.lag += Math.min(200, now - state.last);
    state.last = now;
    const redraw = state.lag >= tick;
    while (state.lag >= tick) {
      state.lag -= tick;
      state.game.step();
      if (active !== state || state.game.done) return;
    }
    if (redraw) state.painter.paint(state.game);
    id = requestAnimationFrame(loop);
  }
  function pause() {
    if (!active || active.paused) return;
    active.paused = true;
    cancelAnimationFrame(id);
    active.game.input.clear();
    mixer.pause();
  }
  function resume() {
    if (!active?.paused) return;
    mixer.resume();
    active.paused = false;
    active.last = performance.now();
    active.canvas.focus({preventScroll:true});
    id = requestAnimationFrame(loop);
  }
  function stop() {
    pending++;
    cancelAnimationFrame(id);
    active?.canvas.remove();
    active = null;
    mixer.stop();
  }
  async function play(stage, mission, level, signal) {
    stop();
    const serial = pending;
    const [arena] = await Promise.all([
      Assets.arena(mission.scene), Assets.load(),
      mixer.prepare(level).catch(error => console.warn('Audio unavailable', error))
    ]);
    if (serial !== pending) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', mission.name + ' • Press Escape to pause');
    const game = new Encounter(mission, mixer, signal);
    const painter = new Painter(canvas, arena);
    stage.replaceChildren(canvas);
    active = {game, painter, canvas, lag: 0, last: performance.now(), paused: false};
    game.step();
    painter.paint(game);
    id = requestAnimationFrame(loop);
    signal('ready');
  }
  function input(event) {
    if (!active || active.paused || event.altKey || event.ctrlKey || event.metaKey) return;
    if (active.game.input.change(event.code, event.type === 'keydown')) event.preventDefault();
  }
  function press(code, down) {
    if (active && !active.paused) active.game.input.change(code, down);
  }
  window.addEventListener('keydown', input);
  window.addEventListener('keyup', input);
  Object.assign(LWM, {play, pause, resume, stop, press, volume: value => mixer.volume(value)});
})();

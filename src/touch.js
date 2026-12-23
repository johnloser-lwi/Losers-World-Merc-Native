'use strict';
// On-screen controls for touch devices. They feed the same input slots as the keyboard.
(() => {
  const {icon,profile}=LWM;
  const root=document.getElementById('touch');
  const capable=navigator.maxTouchPoints>0;
  // Until the player chooses, follow the device: on for phones and tablets, off beside a mouse.
  const enabled=()=>capable && (profile.touch ?? matchMedia('(pointer:coarse)').matches);

  // The game reads input at 30 fps. Hold very short taps long enough for a step to see them.
  const SHORTEST=70;
  const pressed=new Map(), releases=new Map();
  function flush(code) {
    if(!releases.has(code)) return;
    clearTimeout(releases.get(code));
    releases.delete(code);
    LWM.press(code,false);
  }
  function press(code) {
    flush(code);
    pressed.set(code,performance.now());
    LWM.press(code,true);
  }
  function release(code) {
    if(!pressed.has(code)) return;
    const wait=SHORTEST-(performance.now()-pressed.get(code));
    pressed.delete(code);
    releases.set(code,setTimeout(flush,Math.max(0,wait),code));
  }

  root.innerHTML=`<button class="touch-pause" tabindex="-1" aria-label="Pause">${icon('pause')}</button>
    <div class="touch-move" role="group" aria-label="Move"><span data-side="KeyA">${icon('left')}</span><span data-side="KeyD">${icon('arrow')}</span></div>
    <div class="touch-actions">${[['Space','Shoot'],['KeyI','Heavy'],['KeyJ','Light'],['KeyW','Jump']].map(([code,name])=>
      `<button tabindex="-1" data-code="${code}">${name}</button>`).join('')}</div>`;
  const pad=root.querySelector('.touch-move'), buttons=root.querySelectorAll('[data-code]');

  // One thumb can slide between left and right without lifting.
  let thumb=null, side='';
  function steer(next) {
    if(next===side) return;
    if(side) release(side);
    side=next;
    if(side) press(side);
    for(const el of pad.children) el.classList.toggle('down',el.dataset.side===side);
  }
  const aim=e=>{
    const box=pad.getBoundingClientRect();
    steer(e.clientX<box.left+box.width/2?'KeyA':'KeyD');
  };
  pad.addEventListener('pointerdown',e=>{thumb=e.pointerId;pad.setPointerCapture(thumb);aim(e);});
  pad.addEventListener('pointermove',e=>{if(e.pointerId===thumb)aim(e);});
  const lift=e=>{if(e.pointerId===thumb){thumb=null;steer('');}};
  pad.addEventListener('pointerup',lift);
  pad.addEventListener('pointercancel',lift);

  for(const el of buttons) {
    const code=el.dataset.code;
    let finger=null;
    el.addEventListener('pointerdown',e=>{
      if(finger!==null && el.classList.contains('down')) return;
      finger=e.pointerId;el.setPointerCapture(finger);
      el.classList.add('down');press(code);
    });
    const up=e=>{
      if(e.pointerId!==finger) return;
      finger=null;el.classList.remove('down');release(code);
    };
    el.addEventListener('pointerup',up);
    el.addEventListener('pointercancel',up);
  }
  root.addEventListener('contextmenu',e=>e.preventDefault());

  function show(fighting) {
    const on=fighting && enabled();
    if(!on) {
      // Pausing lifts every control, even with fingers still down.
      steer('');thumb=null;
      for(const el of buttons) {el.classList.remove('down');release(el.dataset.code);}
    }
    root.querySelector('[data-code=Space]').textContent=profile.hero==='bigBrother'?'Spin':'Shoot';
    root.hidden=!on;
    document.documentElement.classList.toggle('touch',enabled());
  }
  LWM.touch={capable,enabled,show,pauseButton:root.querySelector('.touch-pause')};
})();

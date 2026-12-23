'use strict';
(() => {
  const {icon,esc,button,small,pose,heroes,cast,chapters,scenes,number,profile,unlockCount,touch}=LWM;
  const get=id=>document.getElementById(id);
  const screen=get('screen'), frame=get('frame'), stage=get('stage'), tools=get('tools');
  const mainChapters=chapters.filter(m=>!m.secret);
  const firstUncleared=()=>chapters.findIndex(m=>!profile.clears[m.id]);
  let page='', chapter=0, mission, story=false, result;
  let run=0, pending, timer, sound, beforeGuide='home';
  let spawned=0, defeated=0;
  const volume=()=>profile.sound ? .85 : 0;
  function cue(type) {
    if(!profile.sound || !window.AudioContext) return;
    try {
      if(!sound){Speaker.media(true);sound=Speaker.open();}
      if(sound.state!=='running') sound.resume().catch(()=>{});
      const seq=({won:[392,494,587,784],lost:[220,185,110],go:[155,235,310],tick:[370],back:[210,150]})[type]||[247,370];
      seq.forEach((freq,i)=>{
        const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*(type==='won'||type==='lost'?.11:.055);
        o.type='triangle';o.frequency.setValueAtTime(freq,t);
        o.frequency.exponentialRampToValueAtTime(freq*.92,t+.09);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.004);
        g.gain.exponentialRampToValueAtTime(.0001,t+.15);
        o.connect(g);g.connect(sound.destination);o.start(t);o.stop(t+.16);
      });
    } catch {}
  }
  function notify(message) {
    clearTimeout(timer);
    get('toast').textContent=message;
    get('toast').classList.add('on');
    timer=setTimeout(()=>get('toast').classList.remove('on'),3400);
  }
  function save() {
    if(!LWM.save()) notify('Browser storage is unavailable. Changes last until this tab closes.');
  }
  function renderTools() {
    const full=document.fullscreenElement;
    tools.innerHTML=small('sound',profile.sound?'sound':'mute',profile.sound?'Mute sound':'Enable sound')+
      (touch.capable?small('touch','pad',touch.enabled()?'Turn off touch controls':'Turn on touch controls'):'')+
      (document.fullscreenEnabled?small('full',full?'exit':'full',full?'Exit fullscreen':'Fullscreen'):'');
  }
  function header(title,back='back',eyebrow='') {
    return '<header>'+small(back,'back','Back')+'<h1>'+esc(title)+'</h1>'+(eyebrow?'<span class="eyebrow">'+esc(eyebrow)+'</span>':'')+'</header>';
  }
  function paint(next,html='') {
    page=next;
    frame.dataset.page=page;
    screen.innerHTML=html;
    frame.hidden=page==='fight';
    LWM.menuTexture(!frame.hidden);
    tools.hidden=['fight','loading'].includes(page);
    stage.hidden=!['fight','paused','loading'].includes(page) && !(page==='guide' && beforeGuide==='paused');
    touch.show(page==='fight');
    if(!frame.hidden) renderTools();
    get('toast').classList.remove('on');
  }
  function home() {
    const nav=[['story','Story Mode','play'],['custom','Custom Mode','editor'],['guide','How to Play','keys']];
    paint('home',`
      <div class="burst"></div><div class="ink"></div><div class="hero-art">${LWM.cover}</div>
      <div class="home-menu">
        <img class="logo" src="art/title.svg" alt="Losers’ World Merc" draggable="false">
        <div class="modes">${nav.map(([action,title,glyph])=>`<button data-do="${action}" class="mode">${icon(glyph)}<span>${title}</span>${icon('next')}</button>`).join('')}</div>
      </div>
      <div class="credits">© 2013 &nbsp; LOSERS’ WORLD INDUSTRIES</div>
      <div class="hint"><kbd>↑</kbd><kbd>↓</kbd> Select &nbsp; <kbd>Enter</kbd> Confirm</div>`);
    screen.querySelector('.mode').classList.add('selected');
  }
  function selectStory() {
    story=true;
    const open=unlockCount();
    const cleared=mainChapters.filter(m=>profile.clears[m.id]).length;
    const secretLocked=open<mainChapters.length;
    const note=secretLocked?'Clear Alien Ship to unlock the secret mission.':
      firstUncleared()<0?'All missions cleared.':'Secret mission unlocked.';
    chapter=Math.min(chapter,open,chapters.length-1);
    const list=chapters.map((m,i)=>{
      const locked=i>open,grade=profile.clears[m.id],secret=m.secret && locked;
      return `<button data-do="chapter:${i}" class="comic chapter ${locked?'locked':''} ${chapter===i?'chosen':''}" ${locked?'disabled':''}>
        <div class="panel" style="--scene:url(../art/${secret?'castle':m.scene}.webp)">
        <div class="label">${secret?'???':m.prologue?'Prologue':number(i+(chapters[0].prologue?0:1))}</div>
        ${secret?'<strong>?</strong>':pose(m.art)}
        ${locked?'<span class="badge">'+icon('lock')+'</span>':grade?'<span class="rank">'+grade+'</span>':''}
        <b${secret?' class="secret-title"':''}>${secret?'Secret Mission':m.name}</b></div></button>`;
    }).join('');
    const current=chapters[chapter];
    paint('story',header('Story Mode','home',cleared+' / '+mainChapters.length+' cleared')+`
      <div class="chapter-row">${list}</div>
      <div class="brief">
        <div><h2>${scenes[current.scene]} &nbsp; <em>//</em> &nbsp; ${current.waves.length} ${current.waves.length===1?'Wave':'Waves'}</h2>
        <p>${current.intro}</p></div>
        ${button('pick','Choose Fighter','next','primary')}
      </div>
      <div class="bottom-note">${icon(secretLocked?'lock':'star')}${note}</div>`);
  }
  const keys=(name,move)=>'<span><kbd>'+name+'</kbd> '+move+'</span>';
  function controls(hero,short=false) {
    const [,light,heavy,special]=heroes[hero];
    if(touch.enabled()) return '<div class="keys">'+keys('Light',light)+keys('Heavy',heavy)+keys(hero==='bigBrother'?'Spin':'Shoot',special)+'</div>';
    return '<div class="keys">'+keys('A / D','Move')+keys('W','Jump')+keys('J',light)+keys('I',heavy)+keys('Space',special)+(short?'':keys('Tab','Pause'))+'</div>';
  }
  function pick(m) {
    mission=m;
    const hero=profile.hero, right=touch.enabled()?'the right arrow':'D';
    paint('pick',header('Choose Fighter','back',mission.name)+`
      <div class="fighters">${Object.entries(heroes).map(([id,[name]])=>`
      <button class="comic fighter ${hero===id?'chosen':''}" aria-pressed="${hero===id}" data-do="hero:${id}">
        <div class="panel" style="--scene:url(../art/${m.scene}.webp)">${pose(cast(id))}<b>${name}</b>
        ${hero===id?'<span class="badge">'+icon('check')+'</span>':''}</div></button>`).join('')}</div>
      <div class="brief"><div><h2>${esc(scenes[m.scene])} &nbsp; <em>//</em> &nbsp; ${m.waves.length} ${m.waves.length===1?'wave':'waves'} &nbsp; <em>//</em> &nbsp; ${m.waves.flat().length} opponents</h2>
      ${controls(hero)}</div>${button('launch','Start Mission','play','primary')}</div>
      <div class="bottom-note">${m.prologue?`Hold ${right} to head into the forest. Use ${touch.enabled()?'Light and Heavy':'J and I'} when the zombies get close.`:`Hold ${right} to find the first enemies. Check both ends of the arena between waves.`}</div>`);
  }
  function guide(from) {
    beforeGuide=from;
    paint('guide',header('How to Play')+`
      <div class="manual">
      <div><h2>Clear every wave</h2><p>Move along the arena to find your targets. Check behind you when the next wave arrives. Pick up ammo and medicine to stay in the fight.</p>
      <div class="commands">${touch.enabled()?keys('Arrows','Move left or right')+keys('Jump','Jump')+keys('Light','Light attack')+keys('Heavy','Heavy attack')+keys('Shoot','Tap to shoot')+keys('Pause','Top right corner'):keys('A / D','Move left or right')+keys('W','Jump')+keys('J','Light attack')+keys('I','Heavy attack')+keys('Space','Tap to shoot')+keys('Tab / Esc','Pause or resume')}</div>
      <p>Big Brother uses a spinning dash in place of a gun. Hold ${touch.enabled()?'Spin':'Space'} to spin, then release to recharge.</p></div>
      <div class="tips">${pose(cast(profile.hero))}<h2>Rank S</h2><p>Finish at full health without using medicine for the highest rank.</p></div>
      </div>`);
  }
  function leave() {
    run++;clearTimeout(pending);LWM.stop();
    if(story) selectStory(); else LWM.editor.open();
  }
  function pause() {
    if(page!=='fight') return;
    LWM.pause();
    let wave=1, cleared=defeated;
    while(wave<mission.waves.length && cleared>=mission.waves[wave-1].length) {
      cleared-=mission.waves[wave-1].length;
      wave++;
    }
    paint('paused',`<div class="pause-card"><h1>Paused</h1><h2>${esc(mission.name)}</h2>
        <p>Wave ${wave} / ${mission.waves.length} &nbsp; · &nbsp; ${defeated} / ${mission.waves.flat().length} defeated</p>
        ${button('resume','Resume','play','primary')+button('launch','Restart','retry')+button('guide','How to Play','keys')+button('leave',story?'Mission Select':'Mission Editor','back')}
        </div>`);
  }
  function resume() {
    paint('fight');LWM.resume();
  }
  function showResult(outcome) {
    result=outcome;
    const {won,grade,health}=outcome;
    const newClear=story && won && !profile.clears[mission.id];
    if(story && won) LWM.finish(mission.id,grade);
    const next=story && won && chapter<chapters.length-1;
    const finale=next && chapters[chapter+1].secret,secret=story && won && mission.secret;
    LWM.stop();
    const caption=finale?'Story Complete':secret?'Court Cleared':won?'Mission Clear':'Defeated';
    const message=won?(story?mission.outro:'All waves cleared. Take another shot at your rank or change the lineup in the editor.'):'The fight’s still on. Retry this mission or switch fighters.';
    paint('result',`
      <div class="result ${won?'win':'lose'}"><section>
      <h2>${esc(mission.name)}</h2><h1>${caption}</h1><p>${message}</p>
      ${finale?'<div class="unlocked">'+icon('star')+(newClear?'Secret mission unlocked':'Secret mission available')+'</div>':''}
      <div class="actions">${next?button('next',finale?'Secret Mission':'Next Mission','next','primary'):button(won?'leave':'launch',won?(story?'Mission Select':'Mission Editor'):'Retry',won?'back':'retry','primary')}
      ${!won?button('pick','Change Fighter'):button('launch','Replay','retry')}
      ${next||!won?button('leave',story?'Mission Select':'Mission Editor'):button('home','Main Menu')}</div>
      </section><aside><div class="big-rank">${grade}</div><h2>Rank</h2><p>${Math.round(health*10)/10} / 10 HP</p></aside></div>`);
    save();cue(won?'won':'lost');
  }
  async function launch() {
    const token=++run;
    clearTimeout(pending);
    spawned=defeated=0;
    paint('loading',`<div class="loading"><h2>${esc(scenes[mission.scene])}</h2><h1>${esc(mission.name)}</h1>
      <div class="loader"></div><span class="load-status" role="status">Loading game…</span> ${controls(profile.hero)}</div>`);
    const failed=()=>{
      if(token!==run || page!=='loading') return;
      LWM.stop();
      const hint='Open the extracted game folder in a current browser. Keep art, audio, game, missions and src beside index.html.';
      paint('error','<div class="loading"><h1>Couldn’t start</h1><p>'+hint+'</p>'+button('leave','Back','back')+'</div>');
    };
    pending=setTimeout(failed,120000);
    try {
      await LWM.play(stage,{...mission,hero:profile.hero},volume(),(event,info)=>{
        if(token!==run) return;
        if(event==='ready'){
          clearTimeout(pending);
          paint('fight'); stage.firstElementChild.focus({preventScroll:true});
          if(document.hidden) pause();
        }
        if(event==='spawn') spawned++;
        if(event==='remaining') defeated=spawned-info;
        if(event==='result') showResult(info);
      });
    } catch(error) {console.error(error);failed();}
  }
  function back() {
    switch(page){
      case 'story':case 'edit':home();break;
      case 'pick':case 'result':case 'error':case 'loading':leave();break;
      case 'guide':if(beforeGuide==='paused'){page='fight';pause();}else home();break;
      case 'paused':resume();break;
      case 'library':LWM.editor.open();break;
      case 'fight':pause();break;
    }
  }
  function act(action) {
    const [name,value]=action.split(':');
    if(name==='sound'){
      profile.sound=!profile.sound;LWM.volume(volume());renderTools();save();cue('tick');return;
    }
    if(name==='touch'){
      profile.touch=!touch.enabled();touch.show(false);save();cue('tick');
      // These pages name the controls, so print them again.
      if(page==='pick')pick(mission);else if(page==='guide')guide(beforeGuide);else renderTools();
      notify('Touch controls '+(profile.touch?'on.':'off.'));return;
    }
    cue(name==='back'||name==='home'?'back':name==='launch'?'go':'select');
    switch(name) {
      case 'full': (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('Press F11 to enter fullscreen.'));break;
      case 'home':home();break;
      case 'story':chapter=firstUncleared();if(chapter<0)chapter=chapters.length-1;selectStory();break;
      case 'chapter':if(+value<=unlockCount()){chapter=+value;selectStory();}break;
      case 'guide':guide(page);break;
      case 'custom':story=false;LWM.editor.open();break;
      case 'hero':profile.hero=value;save();pick(mission);break;
      case 'pick':pick(story?chapters[chapter]:mission);break;
      case 'launch':launch();break;
      case 'resume':resume();break;
      case 'back':back();break;
      case 'leave':leave();break;
      case 'next':if(story && result.won && chapter+1<chapters.length && chapter<unlockCount()){chapter++;selectStory();}break;
      default:LWM.editor.act(name,value);
    }
  }
  Object.assign(LWM,{paint,notify,saveProfile:save,header,pick});
  frame.addEventListener('click',e=>{
    const target=e.target.closest('button[data-do]');
    if(target && !target.disabled)act(target.dataset.do);
  });
  touch.pauseButton.addEventListener('click',pause);
  frame.addEventListener('pointerover',e=>{
    const el=e.target.closest('.mode');
    if(e.pointerType==='touch' || !el || el.classList.contains('selected')) return;
    screen.querySelector('.selected')?.classList.remove('selected');
    el.classList.add('selected');cue('tick');
  });
  window.addEventListener('keydown',e=>{
    const key=e.key;
    if(page==='fight'){
      if(key==='Escape'||key==='Tab'||e.code==='KeyP'){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat) pause();
      }
      return;
    }
    if(page==='paused' && ['Escape','Tab','p','P'].includes(key)){
      e.preventDefault();if(!e.repeat)resume();return;
    }
    if(key==='Escape'){if(!e.repeat)back();return;}
    if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(key==='Enter'){
      if(e.target.closest('button:focus-visible')) return;
      e.preventDefault();
      if(!e.repeat)screen.querySelector('.selected,.primary,.mode')?.click();
      return;
    }
    if(key.startsWith('Arrow')){
      const delta=['ArrowUp','ArrowLeft'].includes(key)?-1:1;
      const items=[...screen.querySelectorAll(page==='home'?'.mode':page==='story'||page==='pick'?'.comic:enabled':'.btn:enabled')];
      if(!items.length)return;
      e.preventDefault();
      const old=items.findIndex(b=>b===document.activeElement||b.matches('.selected,.chosen'));
      const next=items[(old+delta+items.length)%items.length];
      if(page==='story'||page==='pick') next.click();
      else {
        items.forEach(el=>el.classList.remove('selected')); next.classList.add('selected'); next.focus();cue('tick');
      }
    }
  },true);
  document.addEventListener('fullscreenchange',renderTools);
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  home();
})();


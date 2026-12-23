'use strict';
(() => {
  const byRole=role=>Object.fromEntries(LWM.actors.filter(a=>a.role===role).map(a=>[a.key,a]));
  const players=byRole('player'), opponents=byRole('enemy');
  const heroes=Object.fromEntries(Object.values(players).map(a=>[a.key,[a.name,...a.moves]]));
  const enemies=Object.fromEntries(Object.values(opponents).map(a=>[a.key,a.name]));
  const scenes = {castle:'Castle',cave:'Caverns',lab:'Laboratory',space:'Space Station',court:'Handball Court',forest:'Forest'};
  const cast = id => players[id].clip;
  const enemyArt = id => opponents[id].clip;
  LWM.healthFor = (id,multiplier)=>Math.max(1,Math.floor(opponents[id].baseHP*multiplier));
  const number = n => String(n).padStart(2,'0');
  const pretty = name => name.replace(/([a-z])([A-Z])/g,'$1 $2').replace('Challeng For','Challenge for');
  function validate({name,waves,scene,health}) {
    if(!name?.trim()) return 'Give your mission a name.';
    if(!Object.hasOwn(scenes,scene)) return 'Choose an arena.';
    if(!Number.isFinite(health) || health<0.01 || health>10) return 'Set enemy health between 1% and 1000%.';
    if(!waves.length || waves.length>32) return 'Use between 1 and 32 waves.';
    if(waves.flat().length+waves.length>253) return 'The mission is full. Remove a wave or an enemy.';
    for(const [i,wave] of waves.entries()) {
      if(!wave.length) return 'Add an enemy to wave '+number(i+1)+'.';
      if(wave.some(id=>!Object.hasOwn(enemies,id))) return 'Unknown enemy in wave '+number(i+1)+'.';
    }
    return '';
  }
  // The physical BioFighter.txt in V6 omits a separator. Repair it only when reading.
  function parse(text,name) {
    if(text.length>32768) throw Error('Choose a V6 mission text file under 32 KB.');
    const params=new URLSearchParams(text.trim().replace('bioFightere=bioFighter','bioFighter&e=bioFighter'));
    const events=params.getAll('e');
    if(events.pop()!=='over' || events.pop()!=='wait') throw Error('A mission must end with e=wait&e=over.');
    const waves=[[]];
    for(const item of events) {
      if(item==='wait') waves.push([]);
      else waves.at(-1).push(item);
    }
    const m={name:name.trim().slice(0,42),waves,scene:params.get('s'),health:Math.round(100*Number(params.get('h')))/100};
    const msg=validate(m);
    if(msg) throw Error(msg);
    return m;
  }
  function serialize(m) {
    const params=new URLSearchParams();
    for(const wave of m.waves) {
      for(const id of wave) params.append('e',id);
      params.append('e','wait');
    }
    params.append('e','over');
    params.append('s',m.scene);
    params.append('h',m.health);
    return params.toString();
  }
  const presets=Object.entries(LWM.library).map(([id,txt])=>({...parse(txt,pretty(id)), source:id}));
  const key='lwm.edition.v1';
  function load() {
    const fallback={hero:'mercenary',sound:true,touch:null,clears:{},custom:[],draft:null};
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if(!saved || !Object.hasOwn(heroes,saved.hero)) return fallback;
      return {...fallback,...saved};
    } catch { return fallback; }
  }
  const profile=load();
  function save() {
    try {localStorage.setItem(key,JSON.stringify(profile));return true;}
    catch {return false;}
  }
  function unlockCount() {
    // A save from before the prologue keeps its unlocked chapters and earned ranks.
    // Leave the prologue ungraded until the player actually completes it.
    const i=LWM.chapters.findIndex((ch,index)=>{
      if(profile.clears[ch.id]) return false;
      return !(ch.prologue && profile.clears[LWM.chapters[index+1]?.id]);
    });
    return i<0 ? LWM.chapters.length : i;
  }
  function finish(id,grade) {
    const idx=LWM.chapters.findIndex(ch=>ch.id===id);
    if(idx<0 || idx>unlockCount() || !/^[SABCD]$/.test(grade)) return false;
    const grades='SABCD';
    const old=profile.clears[id];
    if(!old || grades.indexOf(grade)<grades.indexOf(old)) profile.clears[id]=grade;
    return true;
  }
  Object.assign(LWM,{heroes,enemies,scenes,cast,enemyArt,number,presets,validate,parse,serialize,profile,save,unlockCount,finish});
})();

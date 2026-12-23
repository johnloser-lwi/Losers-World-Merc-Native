'use strict';
(() => {
  const {profile,icon,small,esc,button,pose,number,enemyArt,enemies,scenes,presets}=LWM;
  const empty=()=>({name:'My Mission',waves:[[]],scene:'castle',health:1});
  let draft=profile.draft || empty(), wave=0, selected=-1, tab='classic', confirming=null;
  const clone=m=>structuredClone(m);
  const store=()=>{profile.draft=draft;LWM.saveProfile();};
  const summary=m=>scenes[m.scene]+' · '+m.waves.length+(m.waves.length===1?' wave':' waves')+' · '+m.waves.flat().length+' foes';
  const cards=Object.keys(enemies).map(id=>
    `<button class="unit" data-do="add:${id}" title="Add ${enemies[id]}">${pose(enemyArt(id))}<span>${enemies[id]}</span>${icon('plus')}</button>`
  ).join('');
  function open() {
    confirming=null;
    const units=draft.waves[wave];
    const health=Math.round(draft.health*100);
    const idx=Object.keys(scenes).indexOf(draft.scene);
    LWM.paint('edit',LWM.header('Custom Mode','home')+`
    <div class="edit-tools">${button('new','New','plus')+button('library','Missions','library')+small('import','upload','Import a mission text file')+small('export','download','Export a mission text file')}</div>
    <div class="workbench">
      <section class="roster"><h2>Add enemies</h2><div class="grid">${cards}</div></section>
      <section class="builder">
        <input type="text" maxlength="42" aria-label="Mission name" id="mission-name" value="${esc(draft.name)}" placeholder="Mission name">
        <div class="settings">
          <div class="arena" style="background-image:linear-gradient(#090b1480,#10101aab),url(art/${draft.scene}.webp)">${small('scene:'+(idx+5)%6,'left','Previous arena')}<strong>${scenes[draft.scene]}</strong>${small('scene:'+(idx+1)%6,'arrow','Next arena')}</div>
          <label>Enemy HP <span><input id="hp" type="number" value="${health}" min="1" max="1000" step="1" aria-label="Enemy health percent"> %</span></label>
        </div>
        <div class="wave-top"><h2>Wave ${number(wave+1)} / ${number(draft.waves.length)}</h2>
        ${small('previous','left','Previous wave')+small('following','arrow','Next wave')+small('insert','plus','Add wave')+small('drop','cross','Delete wave')}</div>
        <div class="sequence">${units.map((id,i)=>`<button data-do="select:${i}" aria-pressed="${i===selected}" title="${enemies[id]} #${i+1}">${pose(enemyArt(id))}<span>${i+1}</span></button>`).join('')||'<p>Pick enemies in spawn order.</p>'}</div>
        <div class="adjust"><span id="unit-info"></span>
          ${small('earlier','left','Move earlier')+small('later','arrow','Move later')+small('remove','cross','Remove enemy')}</div>
      </section>
    </div>
    <div class="editor-bottom"><div>${esc(summary(draft))}</div>${button('save','Save Mission','save')+button('test','Choose Fighter','next','primary')}</div>`);
    const name=document.getElementById('mission-name'), hp=document.getElementById('hp');
    name.oninput=()=>{draft.name=name.value;store();};
    function showHealth() {
      const id=units[selected];
      document.getElementById('unit-info').textContent=id ? enemies[id]+' · '+LWM.healthFor(id,draft.health)+' HP' : 'Select an enemy';
    }
    showHealth();
    hp.oninput=()=>{draft.health=Math.max(1,Math.min(1000,Math.round(Number(hp.value)||1)))/100;showHealth();store();};
    hp.onchange=()=>{hp.value=Math.round(draft.health*100);};
    const disable=(a,flag)=>document.querySelector('[data-do="'+a+'"]').disabled=flag;
    disable('previous',wave===0);disable('following',wave===draft.waves.length-1);
    disable('insert',draft.waves.length>=32);disable('drop',draft.waves.length===1 && !units.length);
    disable('earlier',selected<=0);disable('later',selected<0||selected>=units.length-1);disable('remove',selected<0);
    document.querySelector('.sequence [aria-pressed="true"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function library() {
    const classic=tab==='classic';
    const items=classic?presets:profile.custom;
    LWM.paint('library',LWM.header('Mission Library')+
      '<div class="tabs">'+button('classic','V6 missions',null,classic?'primary':'')+
      button('saved','My missions',null,classic?'':'primary')+button('import','Import','upload')+'</div>'+
      '<div class="shelf">'+items.map((m,i)=>`<div class="slot">
        <button data-do="load:${i}">${pose(enemyArt(m.waves.at(-1).at(-1)))}<span><strong>${esc(m.name)}</strong><br>${m.source==='SwordAndHammer'?'Unlisted bonus · ':''}${esc(summary(m))}</span>${icon('arrow')}</button>
        ${classic?'':confirming===i?button('delete:'+i,'Delete?'):small('confirm:'+i,'cross','Delete saved mission')}</div>`).join('')+
      (items.length?'':'<p>Save a mission in Custom Mode to add it here.</p>')+'</div>'+
      '<div class="bottom-note">Select a mission to load a copy into the editor. Save your changes before switching.</div>');
  }
  function load(m) {
    draft=clone(m); delete draft.source;
    wave=0;selected=draft.waves[0].length-1; store(); open();
  }
  function valid() {
    const msg=LWM.validate(draft);
    if(msg)LWM.notify(msg);
    return !msg;
  }
  function save() {
    if(!valid())return;
    if(!draft.id)draft.id=Date.now();
    const i=profile.custom.findIndex(m=>m.id===draft.id);
    if(i<0)profile.custom.unshift(clone(draft));
    else profile.custom[i]=clone(draft);
    LWM.notify('Saved to My missions.');
    store();
  }
  const file=document.getElementById('file');
  file.onchange=async()=>{
    const f=file.files[0];
    if(!f)return;
    try{
      if(f.size>32768)throw Error('Choose a file under 32 KB.');
      load(LWM.parse(await f.text(),f.name.replace(/\.txt$/i,'')));
    }catch(error){LWM.notify(error.message);}
    file.value='';
  };
  function download(){
    if(!valid())return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([LWM.serialize(draft)],{type:'text/plain'}));
    a.download=(draft.name.replace(/[^a-z0-9 _-]/gi,'').trim()||'Mission')+'.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  function act(name,value) {
    const list=draft.waves[wave],i=Number(value);
    switch(name){
      case 'test':if(valid()) LWM.pick(clone(draft));return;
      case 'library':case 'classic':tab='classic';library();return;
      case 'saved':tab='saved';confirming=null;library();return;
      case 'load':load((tab==='classic'?presets:profile.custom)[i]);return;
      case 'confirm':confirming=i;library();return;
      case 'delete':if(profile.custom[i].id===draft.id)delete draft.id;profile.custom.splice(i,1);store();confirming=null;library();return;
      case 'save':save();return;
      case 'import':file.click();return;
      case 'export':download();return;
      case 'new':load(empty());return;
      case 'add':
        if(draft.waves.flat().length+draft.waves.length>=253){LWM.notify('The mission is full.');return;}
        list.push(value);selected=list.length-1;break;
      case 'scene':draft.scene=Object.keys(scenes)[i];break;
      case 'select':selected=i;break;
      case 'previous':case 'following':wave+=name==='previous'?-1:1;selected=draft.waves[wave].length-1;break;
      case 'insert':
        if(!list.length){LWM.notify('Add an enemy before starting a new wave.');return;}
        if(draft.waves.flat().length+draft.waves.length>=252){LWM.notify('The mission is full.');return;}
        draft.waves.splice(++wave,0,[]);selected=-1;break;
      case 'drop':
        draft.waves.splice(wave,1);
        if(!draft.waves.length) draft.waves=[[]];
        wave=Math.min(wave,draft.waves.length-1);selected=draft.waves[wave].length-1;break;
      case 'remove':list.splice(selected,1);selected=Math.min(list.length-1,selected);break;
      case 'earlier':case 'later':{
        const to=selected+(name==='earlier'?-1:1);
        [list[selected],list[to]]=[list[to],list[selected]];
        selected=to;break;
      }
      default:return;
    }
    store();open();
  }
  LWM.editor={open,act};
})();

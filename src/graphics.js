'use strict';
(() => {
  const glyphs = {
    play:'M5 2v20l17-10z',
    story:'M2 4l9 2v16l-9-3zm20 0-9 2v16l9-3z M4 1l7 2 1 1 1-1 7-2v2l-8 2-8-2z',
    editor:'M2 6h4V3h3v3h13v3H9v3H6V9H2zm0 9h13v-3h3v3h4v3h-4v3h-3v-3H2z',
    keys:'M1 4h22v16H1zM4 7v2h2V7zm5 0v2h2V7zm5 0v2h2V7zm4 0v2h2V7zM4 11v2h2v-2zm5 0v2h2v-2zm5 0v2h2v-2zm4 0v2h2v-2zM6 15v2h12v-2z',
    full:'M2 2h8v3H5v5H2zM22 2v8h-3V5h-5V2zM2 22v-8h3v5h5v3zM22 22h-8v-3h5v-5h3z',
    exit:'M10 10H2V7h5V2h3zm4 0V2h3v5h5v3zm-4 4v8H7v-5H2v-3zm4 0h8v3h-5v5h-3z',
    sound:'M1 8h4l6-5v18l-6-5H1zM14 6q6 6 0 12l-1.6-2q4-4 0-8zm4-4q10 10 0 20l-2-2q8-8 0-16z',
    mute:'M1 8h4l6-5v18l-6-5H1zm14-1 3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3-3-3z',
    back:'M2 12 13 2v6h9v8h-9v6z',
    next:'m2 3 6 9-6 9h6l6-9-6-9zm9 0 6 9-6 9h6l6-9-6-9z',
    lock:'M5 10H4v12h16V10h-1V8a7 7 0 0 0-14 0zm4 0V8a3 3 0 1 1 6 0v2zm2 4h2v5h-2z',
    check:'M1 12l4-4 5 5L20 3l4 4-14 14z',
    plus:'M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8z',
    cross:'M3 6l3-3 6 6 6-6 3 3-6 6 6 6-3 3-6-6-6 6-3-3 6-6z',
    retry:'M2 1l4 4a10 10 0 1 1-4 10h4a6 6 0 1 0 3-7l4 4H2z',
    arrow:'M5 2h6l9 10-9 10H5l9-10z',
    save:'M2 2h16l4 4v16H2zm4 1v7h10V3zm1 12v6h10v-6z',
    upload:'M10 16V9H5l7-8 7 8h-5v7zM2 15h4v4h12v-4h4v7H2z',
    download:'M10 2h4v7h5l-7 8-7-8h5zM2 15h4v4h12v-4h4v7H2z',
    star:'M12 0l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z',
    pause:'M5 2h5v20H5zm9 0h5v20h-5z',
    pad:'M5 5h14l4 14h-5l-3-4H9l-3 4H1zM7 7v2H5v2h2v2h2v-2h2V9H9V7zm8 2v3h3V9z',
    library:'M1 3h5v18H1zm7 0h5v18H8zm6 1 5-1 4 17-5 1z',
    left:'M19 2h-6L4 12l9 10h6l-9-10z'
  };
  const icon=name=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+glyphs[name]+'"/></svg>';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const small=(action,glyph,label,extra='')=>'<button class="tool '+extra+'" data-do="'+action+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(glyph)+'</button>';
  const button=(action,text,glyph='',cls='')=>'<button data-do="'+action+'" class="btn '+cls+'">'+(glyph?icon(glyph):'')+'<span>'+esc(text)+'</span></button>';
  const pose=(name,cls='')=>'<img draggable="false" class="pose '+cls+'" src="art/cast/'+(name==='EMercenary'?'Mercenary':name)+'.webp" alt="">';
  // An inline crop of the original 2013 cover, kept in the illustrator's coordinates.
  const cover = '<svg aria-hidden="true" viewBox="0 0 380 765" class="merc-art"><defs><clipPath id="silhouette"><path d="M98 75 Q115 25 186 14 L237 10 Q313 44 326 91 Q337 130 326 169 L309 214 301 224 304 240 Q319 254 309 267 Q351 313 351 415 L355 452 351 460 328 460 314 449 322 410 Q311 374 291 365 L276 393 272 455 281 472 259 493 Q265 508 236 568 L227 651 238 663 235 679 230 680 249 724 238 747 215 755 178 727 181 685 176 680 180 663 174 645 172 618 135 588 92 600 66 553 69 510 57 505 22 449 5 412 22 387 5 325 4 293 17 258 46 231 67 182 90 167 Q80 116 98 75Z M145 501L142 518 153 535 165 537 166 527Z" clip-rule="evenodd"/></clipPath></defs><image href="art/cover.webp" width="412.14659685863876" height="824.5894736842105" x="-30" y="-50" preserveAspectRatio="none" clip-path="url(#silhouette)"/></svg>';
  function texture() {
    const ctx=document.querySelector('#print').getContext('2d');
    let seed=891;
    const random=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296;
    for(let i=0;i<44000;i++) {
      const x=random()*1920, y=random()*1080;
      ctx.globalAlpha=random()*.25;
      ctx.fillStyle=random()<.6?'#020209':'#ffffe0';
      ctx.fillRect(x,y,random()*3,random()*2);
    }
    for(let i=0;i<130;i++){
      const x=random()*1920, y=random()*1080;
      ctx.globalAlpha=random()*.16;
      ctx.fillStyle='#030414';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-150*random(),y+80);
      ctx.lineTo(x+random()*4,y-1);ctx.fill();
    }
  }
  // Recreate the exact same seeded print when menus return. A hidden
  // 1920 × 1080 RGBA canvas otherwise outlives the entire fight.
  function menuTexture(visible) {
    const print=document.getElementById('print');
    if (!visible && print.width) {
      print.width=print.height=0;
    } else if (visible && !print.width) {
      print.width=1920;print.height=1080;texture();
    }
  }
  // Every page is laid out at 1920 × 1080. Only the finished picture is scaled to the window,
  // so text and spacing cannot shift between screens.
  const game=document.getElementById('game');
  const fit=()=>game.style.setProperty('--fit',Math.min(game.clientWidth/1920,game.clientHeight/1080));
  new ResizeObserver(fit).observe(game);
  fit();
  texture();
  Object.assign(LWM,{icon,esc,small,button,pose,cover,menuTexture});
})();

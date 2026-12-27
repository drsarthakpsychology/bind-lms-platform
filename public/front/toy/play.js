// The living clinic for the first screen. start(stage, V): V = {facts, calm(), openRoom(id), onRoom(fn), play}
// First a picture, then (on a good phone or laptop) the scene, in exactly the same place. Without 3D: pictures, same taps, same words.
const here=new URL('.',import.meta.url).href;
const SHAPES=/*shapes*/{"reception":[[10.2,69.4],[29.3,67.5],[28.6,45.3],[8.9,46.5]],"consulting":[[29.3,67.5],[53.5,65],[53.6,43.7],[28.6,45.3]],"notice":[[53.5,65],[68.2,63.5],[68.8,42.7],[53.6,43.7]],"discussion":[[8.7,43.8],[36.5,42.1],[36.1,18.6],[7.3,19.1]],"desk":[[36.5,42.1],[51.3,41.3],[51.3,18.4],[36.1,18.6]],"doctors":[[51.3,41.3],[68.8,40.3],[69.4,18.1],[51.3,18.4]],"online":[[64.5,82.3],[70.1,91],[91.7,87.7],[92.6,72.7],[84.9,66.3],[75.3,62.3],[64.9,68.5]]}/*end*/;
export function start(stage,V){
 const root=document.documentElement,q=new URLSearchParams(location.search),calm=!!V.calm?.(),wide=matchMedia('(min-width:1024px)'),fine=matchMedia('(pointer:fine)').matches;
 let api=null,mode='flat',opening=false,open=null,playFlat=null,moved=false,ready=null;
 const small=innerWidth<700?'-s':'',pic=n=>`${here}stills/${n}${small}.webp`;
 stage.classList.add('toy');
 if(!stage.querySelector('.frame'))stage.innerHTML=`<div class="flat"><div class="frame"><img class="base" alt="" draggable="false" src="${pic(calm?'open':'shut')}" fetchpriority="high" width="1300" height="1000"></div></div>`;
 stage.insertAdjacentHTML('beforeend',`<canvas tabindex="-1" aria-label="The clinic as a small world. The arrow keys walk through it. The questions stand beside it as buttons."></canvas><p class="hint" aria-hidden="true">${fine?'Click a room, or walk with the arrow keys':'Tap a room. She walks there.'}</p><button class="whole" type="button"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 3 9l5 5M3.5 9H12a5 5 0 0 1 0 8h-1"/></svg>Whole clinic</button>`);
 const flat=stage.querySelector('.flat'),frame=stage.querySelector('.frame'),canvas=stage.querySelector('canvas'),base=frame.querySelector('.base');base.alt='A drawn toy clinic with six rooms and a staircase, and a house across the road.';
 // where the picture may stand inside the stage, as parts of its width and height
 const safe=id=>wide.matches?(id?[.07,.10,.90,.68]:[.015,.075,.965,.87]):id?[0,0,1,1]:[0,0,1,1];
 const lay=()=>{const[x,y,w,h]=safe(open);Object.assign(flat.style,{inset:'auto',left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'})};lay();
 const unpress=()=>{if(wide.matches)document.querySelectorAll('.v-rooms [aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'))};unpress();
 let ht;const hint=on=>{clearTimeout(ht);stage.classList.toggle('hinting',on);if(on)ht=setTimeout(()=>stage.classList.remove('hinting'),7000)};
 const mark=(id,away=!!id)=>{open=id;root.classList.toggle('room-open',!!id);stage.classList.toggle('inside',away);lay()};
 // ---------- the light version
 const load=n=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=pic(n);i.alt='';i.draggable=false;i.width=1300;i.height=1000});
 let top=null;const show=async n=>{const i=await load(n);if(!i||mode!=='flat')return;i.className='up';frame.append(i);i.getBoundingClientRect();i.classList.add('on');const old=top;top=i;setTimeout(()=>old?.remove(),calm?0:380)};
 const clearTop=()=>{const t=top;top=null;if(t){t.classList.remove('on');setTimeout(()=>t.remove(),360)}};
 async function flatOpening(){const im={};let dead=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));opening=true;
  playFlat=()=>{dead=true;opening=false;playFlat=null;frame.querySelectorAll('.night,.shut').forEach(e=>e.remove());base.src=pic('open');clearTop();hint(true)};
  im.open=await load('open');for(const n of['consulting0','consulting','discussion0','discussion'])load(n).then(i=>im[n]=i);if(dead||!im.open)return;
  const shut=base.cloneNode();shut.className='shut';shut.src=pic('shut');base.src=im.open.src;const nights=Object.values(SHAPES).map(p=>{const d=document.createElement('div');d.className='night';d.style.clipPath=`polygon(${p.map(a=>a.join('% ')+'%').join(',')})`;frame.append(d);return d});frame.append(shut);
  await wait(700);if(dead)return;await shut.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 88% 0)'}],{duration:1100,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished.catch(()=>{});if(dead)return;shut.remove();
  for(const n of nights){n.classList.add('lit');await wait(260);if(dead)return}
  const step=async(n,ms)=>{if(im[n])await show(n);await wait(ms);return dead};
  if(await step('consulting0',900)||await step('consulting',1200)||await step('discussion0',800)||await step('discussion',1300))return;clearTop();nights.forEach(n=>n.remove());await wait(500);if(!dead){opening=false;playFlat=null;hint(true);swap()}}
 frame.addEventListener('click',e=>{if(opening)return;if(open){goWhole();return}const b=frame.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*100,y=(e.clientY-b.top)/b.height*100;let hit=null;for(const k in SHAPES){const xs=SHAPES[k].map(a=>a[0]),ys=SHAPES[k].map(a=>a[1]);if(x>Math.min(...xs)&&x<Math.max(...xs)&&y>Math.min(...ys)&&y<Math.max(...ys))hit=k}if(hit)V.openRoom(hit,'picture')});
 // ---------- rooms
 function goWhole(){end();mark(null);if(mode==='live')api.go(null);else clearTop();unpress()}
 V.onRoom((id,before,from)=>{if(from==='opening')return;end();hint(false);mark(id);if(mode==='live')api.go(id);else show(id);
  if(!wide.matches)requestAnimationFrame(()=>{const a=document.querySelector(`[data-answer="${id}"]`),bar=innerWidth<700?84:20;if(!a)return;const over=a.getBoundingClientRect().bottom-(innerHeight-bar),room=stage.getBoundingClientRect().top-4;if(over>4)scrollBy({top:Math.min(over,Math.max(0,room)),behavior:calm?'auto':'smooth'})})});
 stage.querySelector('.whole').addEventListener('click',e=>{e.stopPropagation();goWhole()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('inside')&&!document.querySelector('dialog[open]')){canvas.blur();goWhole()}});
 // ---------- walking with the keys: only while the picture has been clicked, so the page keeps its own keys
 const seen=()=>{const r=stage.getBoundingClientRect();return r.bottom>120&&r.top<innerHeight-120};const down=new Set(),dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},steer=()=>{let x=0,z=0;for(const k of down){x+=dir[k][0];z+=dir[k][1]}api?.key(x,z)};
 addEventListener('keydown',e=>{const a=document.activeElement;if(!dir[e.key]||mode!=='live'||e.altKey||e.ctrlKey||e.metaKey||!(a===canvas||((!a||a===document.body)&&dir[e.key][0]&&seen())))return;if(a!==canvas)canvas.focus({preventScroll:true});e.preventDefault();if(e.repeat)return;end();hint(false);if(!down.size)mark(null,true);down.add(e.key);steer()});addEventListener('keyup',e=>{if(down.delete(e.key))steer()});canvas.addEventListener('blur',()=>{if(down.size){down.clear();steer()}});
 // ---------- the opening: any touch, key or scroll ends it
 function end(){if(!opening)return;opening=false;if(mode==='live'){api.finish();hint(true)}else playFlat?.()}
 for(const k of['pointerdown','keydown','wheel','touchmove','scroll'])addEventListener(k,e=>{moved=true;if(opening&&!e.target.closest?.('.v-again'))end()},{passive:true,capture:true});
 const live=()=>{opening=true;api.opening(()=>{opening=false;hint(true)})};
 function play(){if(calm)return;playFlat?.();mark(null);unpress();clearTop();hint(false);if(mode==='live')live();else flatOpening()}
 // ---------- the living scene
 function able(){if(q.has('flat')||calm)return false;if(q.has('force'))return true;const c=navigator.connection;if(c&&(c.saveData||/2g|3g/.test(c.effectiveType||'')))return false;if((navigator.deviceMemory||8)<3||(navigator.hardwareConcurrency||8)<4)return false;try{const g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});const ok=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext();return ok}catch{return false}}
 function toFlat(){if(mode!=='live')return;mode='flat';opening=false;stage.classList.remove('live');base.src=pic('open');try{api.dispose()}catch{}api=null;ready=null;if(open)show(open);else mark(null)}
 async function make(){const m=await import(here+'clinic.js'),f=V.facts||{};ready=await m.clinic(canvas,{batch:String(f.batch||f.cohort||'Batch 3').replace(/^Cohort Three$/,'Batch 3'),light:!fine,dpr:Math.min(devicePixelRatio||1,wide.matches?1.75:2),shadow:wide.matches?2048:1280,onPick:id=>{hint(false);if(id)V.openRoom(id,'picture');else{mark(null,true);unpress()}},onTouch:()=>canvas.focus({preventScroll:true}),onLost:toFlat,onSlow:q.has('force')?null:toFlat});
  const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w&&h)ready?.size(w,h,safe)};size();new ResizeObserver(()=>{lay();size()}).observe(stage);return ready}
 const two=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const on=async()=>{await two();stage.classList.add('live');window.toy=api};
 async function swap(){if(!ready||opening||mode==='live')return;api=ready;mode='live';api.reset(true);if(open){api.jump(open)}hint(!open);await on()}
 (async()=>{if(calm)return;if(!able()){if(V.play!==false)flatOpening();else base.src=pic('open');return}
  let late=false;const t=setTimeout(()=>{late=true;if(!open&&!moved)flatOpening()},q.has('force')?6e4:5000);
  try{await make()}catch(e){console.warn('3D not possible, pictures stay.',e);clearTimeout(t);if(!late&&!open)flatOpening();return}
  clearTimeout(t);if(late||open||scrollY>innerHeight*.5||V.play===false){swap();return}
  api=ready;mode='live';api.reset(false);await on();if(!q.has('hold'))live()})();
 return{again:play}}

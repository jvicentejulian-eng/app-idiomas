'use strict';
/* =====================================================================
   Modos de estudio (traídos de la app de test y adaptados a idiomas):
   · Camino: las lecciones como un sendero con estrellas.
   · Modo coche: audio sin tocar el móvil (español → japonés → repetir).
   · Tacos: el taco «Repaso» (fallos y ★) y tacos propios.
   · Examen: simulacro tipo JLPT (N5/N4) corregido al final.
   · Patata caliente: 10 preguntas contra reloj.
   Usa las variables y funciones de index.html (ST, ITEMS, LESS, PILLS…).
   ===================================================================== */

const MCSS=`
.mgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.mgrid a{display:flex;flex-direction:column;gap:2px;background:var(--card);border-radius:16px;box-shadow:var(--sh);padding:14px;text-decoration:none;color:inherit;min-height:84px}
.mgrid a b{font-size:16px}.mgrid a small{color:var(--mut);font-size:13px}.mgrid a .e{font-size:24px}
.unit h3{margin:18px 4px 4px}
.step{display:flex;align-items:center;gap:14px;margin:12px 0;transform:translateX(calc(var(--o) * 26px))}
.node{width:66px;height:66px;border-radius:50%;padding:0;font-size:20px;font-weight:800;flex:0 0 auto;border-width:3px}
.node.s0{background:var(--card)}.node.s1{background:color-mix(in srgb,var(--acc) 20%,var(--card))}.node.s2{background:color-mix(in srgb,var(--acc) 45%,var(--card))}
.node.s3{background:color-mix(in srgb,var(--gold) 55%,var(--card));border-color:var(--gold)}
.node.cur{border-color:var(--acc);box-shadow:0 0 0 6px var(--acc2)}.node.exam{border-style:dashed}
.nl{font-size:14px;line-height:1.3}.nl small{color:var(--mut)}
.carw{max-width:520px;margin:0 auto;text-align:center}
.carh{display:flex;align-items:center;gap:10px;margin:4px 0 10px}.carh b{flex:1;text-align:left}.carh button{width:44px;padding:0}
.carsrc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.carsrc button{display:flex;flex-direction:column;align-items:center}
.carsrc button small{font-weight:500;color:var(--mut)}.carsrc button.on{background:var(--acc2);border-color:var(--acc);color:var(--acc)}
.carbig{width:100%;min-height:96px;font-size:24px;margin:12px 0;border-radius:20px}
.carrow{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.carrow button{min-height:74px;font-size:18px}
.cartx{min-height:120px;display:flex;flex-direction:column;justify-content:center;gap:6px;padding:10px}
.cartx .es{font-size:20px;color:var(--mut)}.cartx .ja{font-size:30px;font-weight:700}
.tmr{height:8px;background:var(--line);border-radius:9px;overflow:hidden;margin:4px 0 10px}.tmr i{display:block;height:100%;background:var(--ko);transition:width .2s linear}
.star{min-height:36px;padding:4px 12px;font-size:14px}.star.on{background:color-mix(in srgb,var(--gold) 30%,var(--card));border-color:var(--gold)}
.taco-pick{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.taco-pick button{min-height:34px;padding:4px 10px;font-size:13px}
.exq{font-size:22px;margin:10px 0}.exq .gap{display:inline-block;min-width:2.2em;border-bottom:2px solid var(--acc);margin:0 2px}
.xres .item{align-items:flex-start}
`;
(()=>{const s=document.createElement('style');s.textContent=MCSS;document.head.appendChild(s)})();

function mInit(){ST.fl=ST.fl||{};ST.decks=ST.decks||{};ST.ex=ST.ex||[];ST.hot=ST.hot||{}}
const META_DIA=30;

/* ---------- nivel de cada cosa ---------- */
function nivelDe(it){if(!it)return 'N5';
  if(it.kind==='kanji')return it.nivel||'N5';if(it.kind==='kana')return 'N5';
  if(it.kind==='frase'){if(it.nivel)return it.nivel;const l=LESS.find(x=>x.id===it.les);return l&&l.nivel==='N4'?'N4':'N5'}
  if(it.kind==='pal'){if(it.nivel)return it.nivel;const ks=[...(it.kj||'')].filter(c=>/[一-龯]/.test(c));return ks.every(c=>ITEMS[c]&&nivelDe(ITEMS[c])==='N5')?'N5':'N4'}
  return 'N5'}
const enNivel=(it,lv)=>lv==='todo'||(lv==='N5'?nivelDe(it)==='N5':true);
const visto=it=>pr(it.id).s>=1;

/* ---------- Hoy: accesos a los modos ---------- */
function modHoy(){mInit();const n=Object.keys(ST.fl).filter(id=>ITEMS[id]).length;setTimeout(bindAviso,0);
  return `${avisoUsuarios()}${typeof valCard==='function'?valCard():''}${typeof navCard==='function'?navCard():''}<div class="mgrid">
  <a href="#camino"><span class="e">🗺️</span><b>Camino</b><small>Las lecciones paso a paso, con estrellas</small></a>
  <a href="#coche"><span class="e">🚗</span><b>Modo coche</b><small>Escuchar y repetir sin tocar el móvil</small></a>
  <a href="#tacos"><span class="e">🗂️</span><b>Tacos</b><small>${n?n+' en tu repaso':'Tus fallos y tus mazos'}</small></a>
  <a href="#examen"><span class="e">📝</span><b>Examen</b><small>${isJa()?'Simulacro tipo JLPT y patata caliente':'Simulacro y patata caliente'}</small></a></div>`}

/* ---------- enganche con los ejercicios: fallos al Repaso, ★ y tacos ---------- */
function modResult(it,good,p){mInit();if(typeof vResult==='function')vResult(it);if(!good)ST.fl[it.id]=1;else if(p.s>=lad(it).length)delete ST.fl[it.id]}
function starHtml(it){mInit();const on=!!ST.fl[it.id];return `<div class="btns" style="margin-top:8px"><button class="star ${on?'on':''}" id="mStar">${on?'★ En Repaso':'☆ A Repaso'}</button><button class="star" id="mTaco">＋ A un taco</button></div><div id="mTacos"></div>`}
function bindStar(it){const b=$('#mStar');if(!b)return;
  b.onclick=()=>{mInit();if(ST.fl[it.id])delete ST.fl[it.id];else ST.fl[it.id]=1;save();b.classList.toggle('on',!!ST.fl[it.id]);b.textContent=ST.fl[it.id]?'★ En Repaso':'☆ A Repaso'};
  $('#mTaco').onclick=()=>{const ks=Object.keys(ST.decks);$('#mTacos').innerHTML=`<div class="taco-pick">${ks.map(k=>`<button data-k="${esc(k)}">${ST.decks[k].includes(it.id)?'✓ ':''}${esc(k)}</button>`).join('')}<button data-new="1">Nuevo taco…</button></div>`;
    $$('#mTacos [data-k]').forEach(x=>x.onclick=()=>{const d=ST.decks[x.dataset.k];if(!d.includes(it.id))d.push(it.id);save();toast('Añadido a «'+x.dataset.k+'»');$('#mTacos').innerHTML=''});
    $('#mTacos [data-new]').onclick=()=>{$('#mTacos').innerHTML=`<div class="row"><input id="mNk" placeholder="Nombre del taco" maxlength="40"><button class="pri" id="mNkOk">Crear</button></div>`;$('#mNk').focus();
      $('#mNkOk').onclick=()=>{const k=$('#mNk').value.trim();if(!k)return;ST.decks[k]=ST.decks[k]||[];if(!ST.decks[k].includes(it.id))ST.decks[k].push(it.id);save();toast('Añadido a «'+k+'»');$('#mTacos').innerHTML=''}}}}

/* ---------- Camino ---------- */
function lesPct(l){const f=l.frases||[];if(!f.length)return 0;return Math.round(f.reduce((a,x)=>a+Math.min(pr(x.id).s,5),0)/(f.length*5)*100)}
const estrellas=v=>v>=90?3:v>=70?2:v>=40?1:0;
function camino(){mInit();const t=today(),hoyN=ST.days[t]||0;
  const cur=(LESS.find(l=>!ST.les[l.id]||lesPct(l)<70)||{}).id;let k=0;
  const niveles=[...new Set(LESS.map(l=>l.nivel||''))];
  const units=niveles.map(nv=>{const ls=LESS.filter(l=>(l.nivel||'')===nv);
    return `<section class="unit"><h3>${esc(nv||'Lecciones')}</h3>${ls.map(l=>{const v=ST.les[l.id]?lesPct(l):0,s=estrellas(v),off=[0,1,2,1,0,-1,-2,-1][k++%8],n=LESS.indexOf(l)+1;
      return `<div class="step" style="--o:${off}"><button class="node s${s} ${l.id===cur?'cur':''}" data-l="${l.id}" aria-label="Lección ${n}: ${esc(l.titulo)}">${n}</button><div class="nl">${l.id===cur?'<b style="color:var(--acc)">Estás aquí</b><br>':''}${esc(l.titulo)}<br><small>${'★'.repeat(s)}${'☆'.repeat(3-s)} · ${ST.les[l.id]?v+' %':'sin empezar'}</small></div></div>`}).join('')}
      ${isJa()&&/^N[45]$/.test(nv)?`<div class="step" style="--o:0"><button class="node exam" data-x="${nv}">📝</button><div class="nl"><b>Examen ${nv}</b><br><small>${(()=>{const e=ST.ex.filter(x=>x.lv===nv);return e.length?'Mejor nota: '+Math.max(...e.map(x=>x.nota))+'/10':'Simulacro de 20 preguntas'})()}</small></div></div>`:''}</section>`}).join('');
  $('#view').innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>Meta de hoy</b><span class="mut">${Math.min(hoyN,META_DIA)}/${META_DIA} ejercicios · racha ${streak()} 🔥</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,hoyN/META_DIA*100)}%"></i></div>
    <p class="sub" style="margin:8px 0 0">Cada casilla es una lección: primero el shadowing; después, al tocarla otra vez, repasas sus frases. Estrellas al 40, 70 y 90 %.</p></div>${hotCard()}${units}`;
  bindHot();
  $$('.node[data-l]').forEach(b=>b.onclick=()=>{const l=LESS.find(x=>x.id===b.dataset.l);if(!ST.les[l.id])location.hash='leccion/'+l.id;else startSession(shuffle(l.frases.map(f=>f.id)))});
  $$('.node[data-x]').forEach(b=>b.onclick=()=>exStart('sim',b.dataset.x));
  const c=$('.node.cur');c&&c.scrollIntoView({block:'center'})}

/* ---------- Tacos ---------- */
function tacos(){mInit();const fl=Object.keys(ST.fl).filter(id=>ITEMS[id]);
  const kinds=ids=>{const c={};ids.forEach(id=>{const k=ITEMS[id].kind;c[k]=(c[k]||0)+1});const N={kana:'kana',kanji:'kanji',pal:'palabras',frase:'frases'};return Object.entries(c).map(([k,n])=>n+' '+N[k]).join(' · ')};
  const row=(name,ids,key)=>{ids=ids.filter(id=>ITEMS[id]);const rp=key==='*';return `<div class="card"><h3>${rp?'⭐ ':''}${esc(name)}</h3><p class="sub" style="margin:0">${ids.length?kinds(ids):'Vacío'}</p>
    ${rp?'<p class="sub" style="margin:6px 0 0">Se llena solo con lo que fallas y lo que marcas con ★. Sale solo cuando lo dominas.</p>':''}
    <div class="btns"><button class="pri" data-a="go" data-k="${esc(key)}" ${ids.length?'':'disabled'}>Practicar</button><button data-a="aud" data-k="${esc(key)}" ${ids.length&&hasVoice()?'':'hidden'}>🎧 Escuchar</button>${rp?'':`<button class="ghost" data-a="del" data-k="${esc(key)}">Borrar</button>`}</div></div>`};
  $('#view').innerHTML=`<div class="card"><h2>Tacos</h2><p class="sub" style="margin:0">Mazos de repaso. Añade cualquier cosa desde el resultado de un ejercicio con «☆ A Repaso» o «＋ A un taco».</p></div>
    ${row('Repaso',fl,'*')}${Object.keys(ST.decks).map(k=>row(k,ST.decks[k],k)).join('')}
    <div class="card"><label class="label" for="nk">Crear un taco</label><div class="row"><input id="nk" placeholder="Por ejemplo: verbos que me cuestan" maxlength="40" style="min-height:46px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);padding:10px"><button id="ck">Crear</button></div></div>`;
  $('#ck').onclick=()=>{const k=$('#nk').value.trim();if(k&&!ST.decks[k]){ST.decks[k]=[];save();tacos()}};
  $$('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,ids=(k==='*'?fl:ST.decks[k]||[]).filter(id=>ITEMS[id]),a=b.dataset.a;
    if(a==='go')startSession(shuffle(ids).slice(0,40));
    else if(a==='aud'){CAR.deck=k==='*'?'Repaso':k;carStart('taco',ids)}
    else if(b.dataset.sure){delete ST.decks[k];save();tacos()}else{b.dataset.sure=1;b.textContent='¿Seguro?'}})}

/* =====================================================================
   Modo coche: voz del dispositivo, en bucle, sin tocar la pantalla
   ===================================================================== */
const CAR={on:false,gen:0,list:[],i:0,state:'idle',src:'frases',deck:'',wl:null,ids:null};
const VOZ_ES='es-ES';
function vSay(text,lang,rate,g,done){if(g!==CAR.gen)return;const u=new SpeechSynthesisUtterance(text);u.lang=lang;const v=voiceFor(lang);if(v)u.voice=v;u.rate=rate||SET.rate;
  u.onend=()=>{if(g===CAR.gen)done()};u.onerror=e=>{if(g===CAR.gen&&!/interrupted|canceled/.test(e.error||''))setTimeout(done,300)};
  speechSynthesis.speak(u);if(speechSynthesis.paused)speechSynthesis.resume()}
/* separa el texto en trozos de japonés y de español para leer cada uno con su voz */
function mixParts(t){t=String(t||'').replace(/\*\*/g,'').replace(/\s*\|\s*/g,', ').replace(/\n- /g,'. ').replace(/\n/g,'. ');
  const out=[];const re=/([぀-ヿ一-龯々ー〜・]+(?:[ 　][぀-ヿ一-龯々ー〜・]+)*)/g;let last=0,m;
  while((m=re.exec(t))){if(m.index>last)out.push({t:t.slice(last,m.index),l:VOZ_ES});out.push({t:m[1],l:LANG.voz});last=re.lastIndex}
  if(last<t.length)out.push({t:t.slice(last),l:VOZ_ES});return out.filter(x=>x.t.replace(/[\s.,:;()«»=+·\-–]/g,'').length)}
function carItem(it){
  if(it.kind==='frase')return {id:it.id,es:it.es,ja:it.jp,r:it.r,steps:[{t:it.es,l:VOZ_ES},{p:1200},{t:it.jp,l:LANG.voz},{p:2600,sh:1},{t:it.jp,l:LANG.voz,rate:Math.min(SET.rate,.75)},{p:2600,sh:1}]};
  if(it.kind==='pal'){const w=it.kana||it.w;return {id:it.id,es:it.es,ja:it.kj||w,r:it.r,steps:[{t:it.es,l:VOZ_ES},{p:1800},{t:w,l:LANG.voz},{p:1600,sh:1},{t:w,l:LANG.voz,rate:.75},{p:1200}]}}
  if(it.kind==='kanji'){const e=(it.ej||[])[0];const s=[{t:'Kanji de '+it.sig,l:VOZ_ES},{p:1500},{t:it.kana,l:LANG.voz},{p:1200}];if(e)s.push({t:e.es,l:VOZ_ES},{p:1000},{t:e.jp,l:LANG.voz},{p:2600,sh:1});return {id:it.id,es:'Kanji: '+it.sig,ja:it.c+(e?' · '+e.jp:''),r:it.kana,steps:s}}
  return {id:it.id,es:it.r||'',ja:it.c,steps:[{t:it.c,l:LANG.voz},{p:1200},{t:it.c,l:LANG.voz},{p:1500}]}}
function pillItem(p){return {pill:p.id,es:'Píldora: '+p.titulo,ja:'💡',steps:[{t:'Píldora.',l:VOZ_ES},...mixParts(p.titulo+'. '+p.texto),{p:800},...(p.ej||[]).flatMap(e=>[{t:e.jp,l:LANG.voz},{p:900},{t:e.es,l:VOZ_ES},{p:1200}])]}}
const CARSRC={frases:'Frases de mis lecciones',palabras:'Vocabulario',kanji:'Kanji y sus frases',repaso:'Mi Repaso'};
function carPool(src){mInit();const all=Object.values(ITEMS);
  if(src==='taco')return (CAR.ids||[]).map(id=>ITEMS[id]).filter(Boolean);
  if(src==='repaso')return Object.keys(ST.fl).map(id=>ITEMS[id]).filter(Boolean);
  if(src==='frases'){const done=all.filter(x=>x.kind==='frase'&&ST.les[x.les]);return done.length?done:all.filter(x=>x.kind==='frase'&&x.les===(LESS[0]||{}).id)}
  if(src==='palabras'){const v=all.filter(x=>x.kind==='pal'&&visto(x));return v.length>=10?v:all.filter(x=>x.kind==='pal').slice(0,60)}
  if(src==='kanji'){const v=all.filter(x=>x.kind==='kanji'&&visto(x));return v.length>=5?v:all.filter(x=>x.kind==='kanji').slice(0,20)}
  return []}
function carMore(){const l=shuffle(carPool(CAR.src)),recent=new Set(CAR.list.slice(-20).map(x=>x.id));let add=l.filter(x=>!recent.has(x.id)).slice(0,20);if(!add.length)add=l.slice(0,20);
  const les=new Set(LESS.filter(x=>ST.les[x.id]).flatMap(x=>x.pild||[]));let ps=shuffle(Object.values(PILLS).filter(p=>!les.size||les.has(p.id)));
  add.forEach((it,n)=>{CAR.list.push(carItem(it));if(n%6===5&&ps.length&&CAR.src!=='taco')CAR.list.push(pillItem(ps.pop()))})}
function carPlay(i){i=Math.max(0,i);if(i>=CAR.list.length)carMore();if(i>=CAR.list.length){CAR.state='idle';coche();return}
  const g=++CAR.gen;CAR.i=i;CAR.state='speaking';CAR.sh=false;coche();
  const st=CAR.list[i].steps;let k=0;
  const nx=()=>{if(g!==CAR.gen)return;if(k>=st.length){setTimeout(()=>{if(g===CAR.gen)carPlay(CAR.i+1)},900);return}
    const s=st[k++];if(s.p){CAR.sh=!!s.sh;carShow();setTimeout(nx,s.p);return}CAR.sh=false;carShow();vSay(s.t,s.l,s.rate,g,nx)};
  if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();setTimeout(nx,150)}else nx()}
function carPause(){if(CAR.state==='speaking'){CAR.gen++;speechSynthesis.cancel();CAR.state='paused';coche()}else{carKeep(true);carPlay(CAR.i)}}
function carStop(){CAR.gen++;try{speechSynthesis.cancel()}catch(e){}CAR.on=false;CAR.state='idle';CAR.list=[];carKeep(false);carWake(false);document.body.classList.remove('focus');location.hash=CAR.src==='taco'?'tacos':'hoy'}
let KEEP=null;
function silentWav(){const sr=8000,n=sr*2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,(i%2?1:-1)*2,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
/* mantiene viva la sesión de audio (Bluetooth/CarPlay, botón de silencio) y conecta los botones del coche */
function carKeep(on){try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch(e){}
  try{if(on){if(!KEEP){KEEP=new Audio(silentWav());KEEP.loop=true;KEEP.setAttribute('playsinline','')}const p=KEEP.play();p&&p.catch(()=>{})}else if(KEEP)KEEP.pause()}catch(e){}
  const ms=navigator.mediaSession;if(!ms)return;try{if(on){ms.setActionHandler('play',()=>{if(CAR.state!=='speaking')carPause()});ms.setActionHandler('pause',()=>{if(CAR.state==='speaking')carPause()});ms.setActionHandler('nexttrack',()=>carPlay(CAR.i+1));ms.setActionHandler('previoustrack',()=>carPlay(CAR.i))}ms.playbackState=on?'playing':'none'}catch(e){}}
async function carWake(on){try{if(on&&!CAR.wl&&navigator.wakeLock){CAR.wl=await navigator.wakeLock.request('screen')}else if(!on&&CAR.wl){const w=CAR.wl;CAR.wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CAR.on)carWake(true)});
function carStart(src,ids){if(!('speechSynthesis' in window)){toast('Este navegador no tiene voz');return}if(src==='taco')CAR.ids=ids;CAR.src=src;if(!carPool(src).length){toast('Ahí todavía no hay nada que escuchar');return}
  if(src!=='taco')G.set('car',src);CAR.on=true;CAR.list=[];carMore();carKeep(true);carWake(true);location.hash='coche';carPlay(0)}
function carShow(){const it=CAR.list[CAR.i]||{},x=$('#ctx');if(!x)return;x.innerHTML=`<div class="es">${esc(it.es||'')}</div><div class="ja ${isJa()?'jp':''}" lang="${LANG.id}">${esc(it.ja||'')}</div>${it.r&&SET.rj!=='nunca'?`<div class="rj">${esc(it.r)}</div>`:''}<div class="sub" style="margin:4px 0 0">${CAR.sh?'🗣️ Repite en voz alta':''}</div>`;
  try{if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:it.es||'',artist:'Modo coche',album:CFG.titulo||'Idiomas'})}catch(e){}}
function coche(){mInit();document.body.classList.add('focus');
  if(!CAR.on){const last=CARSRC[G.get('car')]?G.get('car'):'frases';
    $('#view').innerHTML=`<div class="carw"><div class="carh"><button id="cx" aria-label="Salir">✕</button><b>🚗 Modo coche</b></div>
    <p class="sub">Escuchas la frase en español, luego en ${esc(LANG.nombre.toLowerCase())} y te deja un hueco para repetirla en voz alta (dos veces, la segunda más lenta). Cada 6 frases, una píldora de gramática.</p>
    ${hasVoice()?'':`<div class="warnbox">Este dispositivo no tiene voz de ${esc(LANG.nombre.toLowerCase())}. Mira Ajustes › Voz.</div>`}
    <div class="carsrc">${Object.entries(CARSRC).filter(([k])=>k!=='kanji'||LANG.escritura).map(([k,n])=>`<button data-s="${k}" class="${k===last?'on':''}">${n}<small>${carPool(k).length}</small></button>`).join('')}</div>
    <p class="sub">Si el móvil se bloquea, la voz se para: mientras conduces, pon el bloqueo automático en «Nunca». Con Bluetooth o CarPlay, conéctalo antes de arrancar.</p>
    <button class="carbig pri" id="cgo">▶ Arrancar</button></div>`;
    let sel=last;$$('[data-s]').forEach(b=>b.onclick=()=>{sel=b.dataset.s;$$('[data-s]').forEach(x=>x.classList.toggle('on',x===b))});
    $('#cgo').onclick=()=>carStart(sel);$('#cx').onclick=()=>{document.body.classList.remove('focus');location.hash='hoy'};return}
  const it=CAR.list[CAR.i]||{};
  $('#view').innerHTML=`<div class="carw"><div class="carh"><button id="cx" aria-label="Parar">✕</button><b>${esc(CAR.src==='taco'?'Taco: '+CAR.deck:CARSRC[CAR.src])} · ${CAR.i+1}</b></div>
   <div class="cartx" id="ctx"></div>
   <button class="carbig pri" id="cpp">${CAR.state==='speaking'?'⏸ Pausa':'▶ Seguir'}</button>
   <div class="carrow"><button id="crp">🔁 Repetir</button><button id="cnx">⏭ Siguiente</button></div>
   <div class="carrow"><button id="cfl" ${it.id?'':'disabled'}>${it.id&&ST.fl[it.id]?'★ En Repaso':'☆ A Repaso'}</button><button id="csp">⏹ Parar</button></div></div>`;
  carShow();$('#cpp').onclick=carPause;$('#crp').onclick=()=>{carKeep(true);carPlay(CAR.i)};$('#cnx').onclick=()=>{carKeep(true);carPlay(CAR.i+1)};$('#csp').onclick=carStop;$('#cx').onclick=carStop;
  if(it.id)$('#cfl').onclick=()=>{if(ST.fl[it.id])delete ST.fl[it.id];else ST.fl[it.id]=1;save();$('#cfl').textContent=ST.fl[it.id]?'★ En Repaso':'☆ A Repaso'}}

/* =====================================================================
   Examen tipo JLPT y patata caliente
   ===================================================================== */
const PART=['は','が','を','に','へ','で','と','も','から','まで','の','や'];
const NOPART=['この','その','あの','どの','とても','いつも','でも','いいえ','ちょっと','もっと','きっと','ずっと','やっと'];
const TIPOS={kread:'Lectura de kanji',kwrite:'Escritura (kanji)',vocab:'Vocabulario',vocabr:'Expresión',partic:'Gramática: partícula',orden:'Gramática: orden',oido:'Comprensión oral',frase:'Comprensión',gram:'Gramática: estructura',pieza:'La pieza que falta',kj:'Kanji en la frase',kn:'Kana en la frase',cual:'¿Cuál es?'};
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
/* lecturas «casi iguales», como en el examen: vocal larga, っ, sonoras */
function casi(k){const out=new Set(),add=s=>{if(s&&s!==k&&!/っっ|んっ|うっ|^っ|っ$/.test(s))out.add(s)};
  add(k.replace(/う(?=[^う]*$)/,''));add(k.replace(/([おこそとのほもよろごぞどぼぽょ])(?!う)/,'$1う'));add(k.replace('っ',''));add(k.replace(/(.)([かきくけこさしすせそたちつてとぱぴぷぺぽ])/,'$1っ$2'));
  const sd={'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ','た':'だ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ'};
  const inv=Object.fromEntries(Object.entries(sd).map(([a,b])=>[b,a]));const i=[...k].findIndex(c=>sd[c]||inv[c]);if(i>=0){const a=[...k];a[i]=sd[a[i]]||inv[a[i]];add(a.join(''))}
  add(k.replace('ゅう','ゆう'));add(k.replace('ょう','よう'));add(k.replace(/ん$/,''));return [...out]}
function mkQ(tipo,enun,ok,cands,exp,item,extra){const o=[ok];for(const c of cands){if(o.length>=4)break;if(c&&!o.includes(c))o.push(c)}if(o.length<3)return null;const opts=shuffle(o);return {tipo,enun,opts,ok:opts.indexOf(ok),exp,item,...(extra||{})}}
function exGen(lv,soloVisto){const all=Object.values(ITEMS),ok=it=>enNivel(it,lv)&&(!soloVisto||visto(it));
  const pal=all.filter(x=>x.kind==='pal'),palK=pal.filter(x=>x.kj&&/[一-龯]/.test(x.kj)&&!/[ァ-ヶ]/.test(x.kj)),fr=all.filter(x=>x.kind==='frase');
  const G={
    kread(){const w=pick(palK.filter(ok));if(!w)return null;const k=hira(w.kana);return mkQ('kread',`<div class="label">¿Cómo se lee?</div><div class="exq jp" lang="ja"><span class="hl">${esc(w.kj)}</span></div>`,k,[...shuffle(casi(k)).slice(0,2),...shuffle(palK).filter(x=>[...x.kana].length===[...k].length).map(x=>hira(x.kana)),...shuffle(palK).map(x=>hira(x.kana))],`${esc(w.kj)} (${esc(w.r)}) = ${esc(w.es)}`,w.id)},
    kwrite(){const w=pick(palK.filter(ok));if(!w)return null;const sw=[...w.kj].map((c,i,a)=>{const it=ITEMS[c];return (it&&it.par||[]).filter(p=>ITEMS[p]&&ITEMS[p].kind==='kanji').map(p=>{const b=[...a];b[i]=p;return b.join('')})}).flat();
      return mkQ('kwrite',`<div class="label">¿Cómo se escribe en kanji?</div><div class="exq jp" lang="ja"><span class="hl">${esc(w.kana)}</span></div>`,w.kj,[...shuffle(sw).slice(0,2),...shuffle(palK).filter(x=>[...x.kj].length===[...w.kj].length).map(x=>x.kj),...shuffle(palK).map(x=>x.kj)],`${esc(w.kana)} → ${esc(w.kj)} = ${esc(w.es)}`,w.id)},
    vocab(){const w=pick(pal.filter(ok));if(!w)return null;return mkQ('vocab',`<div class="label">¿Qué significa?</div><div class="exq ${isJa()?'jp':''}" lang="${LANG.id}">${esc(w.kj||w.kana||w.w)}</div>`,w.es,shuffle(pal).map(x=>x.es),`${esc(w.kj||w.kana||w.w)}${w.r?' ('+esc(w.r)+')':''} = ${esc(w.es)}`,w.id)},
    vocabr(){const w=pick(pal.filter(ok));if(!w)return null;const f=x=>x.kj||x.kana||x.w;return mkQ('vocabr',`<div class="label">¿Cómo se dice?</div><div class="exq">${esc(w.es)}</div>`,f(w),shuffle(pal).map(f),`${esc(f(w))} = ${esc(w.es)}`,w.id)},
    partic(){const c=shuffle(fr.filter(ok));for(const f of c){const ch=f.jp.split(' ');const idx=shuffle(ch.map((_,i)=>i).slice(0,-1)).find(i=>!NOPART.includes(ch[i])&&PART.some(p=>ch[i].endsWith(p)&&ch[i].length>p.length));if(idx===undefined)continue;
        const p=PART.filter(p=>ch[idx].endsWith(p)).sort((a,b)=>b.length-a.length)[0];const shown=ch.map((x,i)=>i===idx?esc(x.slice(0,-p.length))+'<span class="gap">（　）</span>':esc(x)).join(' ');
        return mkQ('partic',`<div class="label">¿Qué va en el hueco?</div><div class="exq jp" lang="ja">${shown}</div><div class="sub">${esc(f.es)}</div>`,p,shuffle(PART),`${esc(f.jp)} = ${esc(f.es)}`,f.id)}return null},
    orden(){const f=pick(fr.filter(x=>ok(x)&&x.jp.split(' ').length>=3));if(!f)return null;const ch=f.jp.split(' ');const perms=new Set();let n=0;while(perms.size<6&&n++<40){const s=shuffle(ch).join(' ');if(s!==f.jp)perms.add(s)}
      return mkQ('orden',`<div class="label">¿Qué orden es el correcto?</div><div class="exq">${esc(f.es)}</div>`,f.jp,[...perms],`${esc(f.jp)} (${esc(f.r)})`,f.id)},
    oido(){if(!hasVoice())return null;const f=pick(fr.filter(ok));if(!f)return null;return mkQ('oido',`<div class="label">Escucha: ¿qué significa?</div><button class="play" id="xpl">🔊</button>`,f.es,shuffle(fr).map(x=>x.es),`${esc(f.jp)} = ${esc(f.es)}`,f.id,{say:f.jp})},
    gram(){if(typeof GRAM==='undefined'||!GRAM.length)return null;const g=pick(GRAM.filter(x=>lv==='todo'||lv==='N4'||x.nivel===lv));return g?gQ(g,pick(g.ej)):null},
    frase(){const f=pick(fr.filter(ok));if(!f)return null;return mkQ('frase',`<div class="label">¿Qué significa?</div><div class="exq ${isJa()?'jp':''}" lang="${LANG.id}">${esc(f.jp)}</div>`,f.es,shuffle(fr).map(x=>x.es),`${esc(f.jp)} = ${esc(f.es)}`,f.id)}};
  return G}
function exBuild(lv,n,soloVisto){const G=exGen(lv,soloVisto);
  const plan=isJa()?['kread','kread','kread','kwrite','kwrite','vocab','vocab','vocabr','partic','partic','gram','gram','gram','orden','orden','oido','frase']:['vocab','vocab','vocabr','frase','frase','orden','oido'];
  const out=[],seen=new Set();let tries=0;while(out.length<n&&tries++<n*25){const t=plan[out.length%plan.length],q=(G[t]&&G[t]())||G.vocab();if(!q)continue;const key=q.tipo+q.item;if(seen.has(key))continue;seen.add(key);out.push(q)}
  return isJa()?out.sort((a,b)=>Object.keys(TIPOS).indexOf(a.tipo)-Object.keys(TIPOS).indexOf(b.tipo)):shuffle(out)}
let EXM=null;const HOT={rapida:['Rápida',8],normal:['Normal',12],tranqui:['Tranquila',20]};
function hotCard(){mInit();return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h3 style="margin:0">🔥 Patata caliente</h3><small class="mut">10 preguntas contra reloj</small></div>
  <p class="sub" style="margin:4px 0 8px">Sobre lo que ya has visto. Si se te quema, no cuenta como fallo en tu repaso.</p>
  <div class="seg">${Object.entries(HOT).map(([k,[n,s]])=>`<button data-h="${k}"><b>${n}</b><br><small>${s} s · récord ${ST.hot[k]!=null?ST.hot[k]+'/10':'—'}</small></button>`).join('')}</div></div>`}
function bindHot(){$$('[data-h]').forEach(b=>b.onclick=()=>exStart('hot','todo',b.dataset.h))}
function exStart(modo,lv,vel){mInit();const hot=modo==='hot';let qs=exBuild(lv,hot?10:20,hot);if(hot&&qs.length<10)qs=exBuild(lv,10,false);
  if(qs.length<5){toast('Todavía hay poco contenido para un examen');return}
  EXM={modo,lv,vel,qs,i:0,ans:[],t0:Date.now(),from:location.hash};location.hash='examen';if(location.hash==='#examen')examen()}
function examen(){mInit();if(!EXM)return exMenu();document.body.classList.add('focus');clearInterval(EXM.tm);
  if(EXM.i>=EXM.qs.length)return exEnd();const q=EXM.qs[EXM.i],hot=EXM.modo==='hot',fb=hot||EXM.modo==='prac';
  $('#view').innerHTML=`<div class="qbar"><button id="qx" aria-label="Salir">✕</button><div class="bar"><i style="width:${EXM.i/EXM.qs.length*100}%"></i></div><span>${EXM.i+1}/${EXM.qs.length}</span></div>
    <div class="card">${hot?'<div class="tmr"><i id="tmr" style="width:100%"></i></div>':''}<div class="label" style="text-align:center">${esc(TIPOS[q.tipo]||'')}</div><div class="prompt">${q.enun}</div>
    <div class="opts ${q.opts.some(o=>o.length>8)?'one':''}">${q.opts.map((o,i)=>`<button class="opt ${q.opts.some(o=>o.length>5)?'long':''} ${/[぀-ヿ一-龯]/.test(o)?'jp':''}" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="after"></div></div>`;
  $('#qx').onclick=()=>{clearInterval(EXM.tm);const f=EXM.from;EXM=null;exVolver(f)};
  if(q.say){const p=()=>speak(q.say);$('#xpl').onclick=p;p()}
  const fin=(i,quemada)=>{clearInterval(EXM.tm);EXM.ans[EXM.i]=i;const good=i===q.ok;
    if(!fb){EXM.i++;return examen()}
    $$('.opt').forEach(b=>{b.disabled=true;const j=+b.dataset.i;b.classList.add(j===q.ok?'good':j===i?'bad':'dim')});
    if(!good&&!quemada&&ITEMS[q.item]){ST.fl[q.item]=1;save()}
    $('#after').innerHTML=`<div class="fb ${good?'ok':'ko'}"><p><b>${good?'¡Bien!':quemada?'🔥 ¡Se quemó!':'Era otra'}</b></p><p class="${isJa()?'jp':''}">${q.exp}</p></div><div class="btns"><button class="pri" id="nx">Siguiente</button></div>`;
    $('#nx').onclick=()=>{EXM.i++;examen()};$('#nx').focus({preventScroll:true})};
  $$('.opt').forEach(b=>b.onclick=()=>fin(+b.dataset.i,false));
  if(hot){const s=HOT[EXM.vel][1]*1000,t0=Date.now();EXM.tm=setInterval(()=>{const left=Math.max(0,1-(Date.now()-t0)/s);const e=$('#tmr');if(e)e.style.width=left*100+'%';if(left<=0)fin(-1,true)},100)}}
function exEnd(){const prac=EXM.modo==='prac';if(prac&&EXM.capa){vInit();ST.hl[EXM.capa]=ST.hl[EXM.capa]||Date.now()}const hot=EXM.modo==='hot'||prac,n=EXM.qs.length,okN=EXM.qs.filter((q,i)=>EXM.ans[i]===q.ok).length,nota=Math.round(okN/n*100)/10;
  if(prac){}else if(hot){ST.hot[EXM.vel]=Math.max(ST.hot[EXM.vel]||0,okN)}
  else{ST.ex.push({d:Date.now(),lv:EXM.lv,n,ok:okN,nota:Math.round(nota*10)/10,min:Math.round((Date.now()-EXM.t0)/60000)});EXM.qs.forEach((q,i)=>{if(EXM.ans[i]!==q.ok&&ITEMS[q.item])ST.fl[q.item]=1})}
  const t=today();ST.days[t]=(ST.days[t]||0)+n;ST.xp+=okN*10;save();
  const porTipo={};EXM.qs.forEach((q,i)=>{const p=porTipo[q.tipo]=porTipo[q.tipo]||[0,0];p[1]++;if(EXM.ans[i]===q.ok)p[0]++});
  const mal=EXM.qs.map((q,i)=>({q,a:EXM.ans[i]})).filter(x=>x.a!==x.q.ok);
  $('#view').innerHTML=`<div class="card" style="text-align:center"><h2>${prac?'💡 Práctica':hot?'🔥 Patata caliente':'📝 Examen '+esc(EXM.lv==='todo'?'':EXM.lv)}</h2><p class="big">${okN}/${n}</p><p class="sub">${prac?(okN===n?'¡Perfecto!':'Lo que falles vuelve en tus repasos'):hot?'Récord: '+ST.hot[EXM.vel]+'/10':'Nota: '+nota.toFixed(1).replace('.',',')+' / 10 · '+(nota>=6?'¡Aprobado!':'Sigue practicando')}</p></div>
    ${!hot?`<div class="card"><h3>Por partes</h3>${Object.entries(porTipo).map(([k,[a,b]])=>`<div class="prow"><span style="width:170px">${esc(TIPOS[k])}</span><span class="bar"><i style="width:${a/b*100}%"></i></span><b>${a}/${b}</b></div>`).join('')}</div>`:''}
    ${mal.length?`<div class="card list xres"><h3>Para repasar</h3><p class="sub">Han ido a tu taco «Repaso».</p>${mal.map(({q,a})=>`<div class="item"><span class="num" style="background:var(--ko2);color:var(--ko)">✗</span><span class="tx"><b class="${isJa()?'jp':''}">${q.exp}</b><small>${esc(TIPOS[q.tipo])}${a>=0?' · marcaste: '+esc(q.opts[a]):' · sin responder'}</small></span></div>`).join('')}</div>`:''}
    <div class="btns"><button id="xr">Otra vez</button><button class="pri" id="xh">Terminar</button></div>`;
  const m=EXM.modo,lv=EXM.lv,v=EXM.vel,f=EXM.from;EXM=null;document.body.classList.remove('focus');
  $('#xr').onclick=()=>{exStart(m,lv,v);if(EXM)EXM.from=f};$('#xh').onclick=()=>exVolver(f)}
function exVolver(f){document.body.classList.remove('focus');if(f&&/^#(hilo|gp|gramatica|valientes|ns|verbos|vb|numeros|navidad|a2|a2s)/.test(f)){location.hash=f.slice(1);return}if(f==='#camino')location.hash='camino';else if(location.hash==='#examen')exMenu();else location.hash='examen'}
function exMenu(){mInit();document.body.classList.remove('focus');const lvs=isJa()?['N5','N4']:['todo'];
  const hist=ST.ex.slice(-8).reverse();
  $('#view').innerHTML=`<div class="card"><h2>📝 Examen</h2><p class="sub" style="margin:0">${isJa()?'Simulacro de 20 preguntas como en el JLPT: lectura y escritura de kanji, vocabulario, partículas, orden de la frase y comprensión. Se corrige al final; lo que falles va a tu taco «Repaso».':'Simulacro de 20 preguntas corregido al final; lo que falles va a tu taco «Repaso».'}</p>
    <div class="btns">${lvs.map(l=>`<button class="${l==='N5'||l==='todo'?'pri':''}" data-lv="${l}">${l==='todo'?'Empezar':'Simulacro '+l}</button>`).join('')}</div>
    ${isJa()?'<p class="sub" style="margin:10px 0 0">N4 incluye también lo de N5, como en el examen real.</p>':''}</div>
    ${hotCard()}
    ${hist.length?`<div class="card list"><h3>Tus simulacros</h3>${hist.map(e=>`<div class="item"><span class="num" style="${e.nota>=6?'':'background:var(--ko2);color:var(--ko)'}">${String(e.nota).replace('.',',')}</span><span class="tx"><b>${esc(e.lv==='todo'?'Simulacro':'Simulacro '+e.lv)} · ${e.ok}/${e.n}</b><small>${new Date(e.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})} · ${e.min} min</small></span></div>`).join('')}</div>`:''}`;
  $$('[data-lv]').forEach(b=>b.onclick=()=>exStart('sim',b.dataset.lv));bindHot()}


/* =====================================================================
   Ficha de una palabra: lectura, kanji que la forman y frases de ejemplo
   ===================================================================== */
function ejemplosDe(w){const out=[],seen=new Set(),push=(jp,r,es,src)=>{if(!jp||seen.has(jp))return;seen.add(jp);out.push({jp,r,es,src})};
  (w.ej||[]).forEach(e=>push(e.jp,e.r,e.es,''));
  const SUF=['',...PART,'です','ですか','ですね','でした','じゃないです','には','では','へは','とは','からは','でも','を','だ'];
  const keys=[w.kj||w.kana||w.w].filter(Boolean);
  const has=t=>{t=String(t||'');const toks=t.split(/[ 、。？！…]/);return keys.some(k=>([...k].length>=2&&/[一-龯]/.test(k))?t.replace(/ /g,'').includes(k):toks.some(x=>x.startsWith(k)&&SUF.includes(x.slice(k.length))))};
  for(const l of LESS)for(const f of l.frases)if(has(f.jp))push(f.jp,f.r,f.es,'Lección: '+l.titulo);
  for(const it of Object.values(ITEMS))if(it.kind==='kanji')for(const e of it.ej||[])if(has(e.jp))push(e.jp,e.r,e.es,'Kanji '+it.c);
  for(const p of Object.values(PILLS))for(const e of p.ej||[])if(has(e.jp))push(e.jp,e.r,e.es,p.titulo);
  return out}
function pal(){mInit();const id=decodeURIComponent(location.hash.split('/').slice(1).join('/')),w=ITEMS[id];if(!w||w.kind!=='pal')return location.hash='vocabulario';
  const p=pr(id),L=lad(w),ej=ejemplosDe(w).slice(0,5),ks=[...(w.kj||'')].filter(c=>ITEMS[c]&&ITEMS[c].kind==='kanji');
  $('#view').innerHTML=`<p><a href="#vocabulario">‹ Vocabulario</a></p><div class="card" style="text-align:center">
    ${w.kj?`<div class="glyph s">${T(w.kj)}</div><div style="font-size:22px">${T(w.kana)}</div>`:`<div class="glyph s" style="font-size:48px">${T(w.kana||w.w)}</div>`}${rj(w.r)}
    <div style="font-size:24px;font-weight:800;margin-top:6px">${esc(w.es)}</div><div style="margin-top:8px"><button class="play" id="pl">🔊</button></div>
    <div class="ladder">${L.map((_,i)=>`<i class="${p.s>=L.length?'m':i<p.s?'on':''}"></i>`).join('')}</div><p class="sub" style="margin:0">${p.s>=L.length?'⭐ Dominada':p.s?`Escalón ${p.s}/${L.length}`:'Aún no la has estudiado'}</p>
    ${starHtml(w)}<div class="btns"><button class="pri" id="prc">Practicar ahora</button></div></div>
    ${ks.length?`<div class="card"><h3>Sus kanji</h3>${ks.map(c=>{const k=ITEMS[c];return `<a class="ex" href="#car/${encodeURIComponent(c)}" style="text-decoration:none;color:inherit"><span class="glyph xs jp" lang="ja" style="width:44px;text-align:center">${esc(c)}</span><div><b>${esc(k.sig)}</b><br><span class="mut">kun: ${T(k.kun)} · on: ${T(k.on)}</span></div></a>`}).join('')}</div>`:''}
    <div class="card"><h3>Así se usa</h3>${ej.length?ej.map(e=>`<div class="ex"><button class="play" data-say="${esc(e.jp)}">🔊</button><div><div style="font-size:19px;font-weight:600">${T(e.jp)}</div>${rj(e.r)}<div class="mut">${esc(e.es)}</div>${e.src?`<small class="mut">${esc(e.src)}</small>`:''}</div></div>`).join(''):'<p class="sub" style="margin:0">Todavía no hay frases con esta palabra.</p>'}</div>`;
  bindRj();bindStar(w);$('#pl').onclick=()=>speak(w.kana||w.w);$$('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));$('#prc').onclick=()=>startSession([id])}

/* ---------- iPhone: modo «reproducción» desde el primer toque (el botón de silencio no corta la voz) ---------- */
(()=>{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||('ontouchend' in document&&/Macintosh/.test(navigator.userAgent));
  const un=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  /* solo en iPhone/iPad: la primera voz tiene que salir de un toque; se «despierta» con una frase vacía */
  if(ios)try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}
  document.removeEventListener('touchend',un,true);document.removeEventListener('click',un,true)};
  document.addEventListener('touchend',un,true);document.addEventListener('click',un,true)})();

/* ---------- aviso: usuarios sin publicar en GitHub ---------- */
function avisoUsuarios(){try{if(!USER||!USER.admin||!ROSTER)return '';const d=draftGet();if(JSON.stringify(d)===JSON.stringify(ROSTER))return '';
  return `<div class="card warnbox" style="font-size:15px"><b>⚠️ Tu lista de usuarios solo está en este navegador.</b><br>Si no la publicas en GitHub, en otro móvil (o si se borra el navegador) tendrás que volver a crear la administradora y los usuarios.
    <div class="btns"><button class="pri" id="avU">Publicarla ahora</button></div></div>`}catch(e){return ''}}
function bindAviso(){const b=$('#avU');if(b)b.onclick=()=>panel()}

/* rutas nuevas que consulta route() de index.html */
const MODV={camino,tacos,coche,examen,pal,valientes:()=>valientes(),hilo:()=>hilo(),gp:()=>gp()};

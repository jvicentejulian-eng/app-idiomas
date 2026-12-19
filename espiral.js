/* =====================================================================
   Camino para valientes: hilos en espiral (la misma frase, de lo básico a lo complejo)
   y puntos de gramática N5/N4 con práctica. Datos: data/<idioma>/hilos.json y gramatica.json
   ===================================================================== */
let GRAM=[],HIL={hilos:[],orden:[]},CAPA={};
const NIVC=['Básico','Medio','Complejo'];
(()=>{const s=document.createElement('style');s.textContent=`
.vbig{display:block;text-decoration:none;color:inherit;background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 16%,var(--card)),var(--card))}
.vbig .label{color:var(--acc)}
.spi{list-style:none;padding:0;margin:8px 0 0}.spi li{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)}
.spi li:first-child{border-top:0}.spi .n{flex:0 0 28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:var(--line)}
.spi li.ok .n{background:var(--ok2);color:var(--ok)}.spi li.cur .n{background:var(--acc);color:#fff}.spi li.off{opacity:.5}
.spi .jp{font-size:18px}.spi small{display:block;color:var(--mut)}
.pz{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.pz button{display:flex;flex-direction:column;align-items:center;min-height:56px;padding:6px 10px}
.pz button .jp{font-size:19px;font-weight:700}.pz button small{font-weight:500;color:var(--mut);font-size:12px}
.pz button.nuevo{border-color:var(--acc);background:var(--acc2)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.chips a{padding:6px 10px;border-radius:999px;background:var(--line);text-decoration:none;color:inherit;font-size:14px}
.chips a.jp{font-size:17px}
.vpath .item.off{opacity:.45;pointer-events:none}
.gpat{font-size:22px;font-weight:800}
`;document.head.appendChild(s)})();

function vInit(){mInit();ST.hl=ST.hl||{};ST.hd=ST.hd||{}}
function trOf(c){const p=c.piezas;return p.map((_,k)=>{const s=p.slice(-k-1);return [s.map(x=>x.jp).join(' '),s.map(x=>x.r).join(' ')]})}

/* carga (la llama loadLang de index.html antes de leer el progreso) */
async function modLoad(base){vPatch();GRAM=[];HIL={hilos:[],orden:[]};CAPA={};
  const [g,h]=await Promise.all([getJSON(base+'gramatica.json').catch(()=>[]),getJSON(base+'hilos.json').catch(()=>null)]);
  GRAM=Array.isArray(g)?g:[];
  if(h&&h.hilos){HIL=h;for(const hi of h.hilos)hi.capas.forEach((c,i)=>{const nv=c.nivel||(c.gram.some(x=>x.startsWith('g4'))?'N4':'N5');
    CAPA[c.id]={...c,hilo:hi,n:i+1,nivel:nv};ITEMS[c.id]={id:c.id,jp:c.jp,r:c.r,es:c.es,tr:trOf(c),kind:'frase',les:'hilo',nivel:nv}})}}
const capaHecha=id=>!!(ST.hl&&ST.hl[id])||pr(id).s>=1;
function capaSig(){return HIL.orden.map(id=>CAPA[id]).find(c=>c&&!capaHecha(c.id))}
function itemsCapa(c){const ks=c.kanji.filter(k=>ITEMS[k]),kn=c.kana.filter(k=>ITEMS[k]);
  return {pal:c.pal.filter(id=>ITEMS[id]),kanji:ks,kana:kn}}

/* sesión de cada día: la capa siguiente entra mezclada (frase + sus palabras + sus kanji + sus kana) */
function modNew(c,p){vInit();const t=today(),cp=capaSig();
  if(!cp||(ST.hd.d===t&&ST.hd.id!==cp.id))return [...c,...p];
  const x=itemsCapa(cp),nuevo=id=>pr(id).s===0;
  const add=[cp.id,...x.pal.filter(nuevo),...x.kanji.filter(nuevo).slice(0,2),...x.kana.filter(nuevo).slice(0,3)];
  const rest=[...c.filter(id=>!add.includes(id)).slice(0,3),...p.filter(id=>!add.includes(id)).slice(0,3)];
  return [...add,...rest]}
/* marca el día en que se empezó una capa (una capa nueva al día en la sesión normal) */
function vResult(it){if(CAPA[it.id]&&ST.hd.d!==today())ST.hd={d:today(),id:it.id}}

/* ---------- vista: camino para valientes ---------- */
function valientes(){vInit();const cp=capaSig();
  const st=id=>capaHecha(id)?'ok':(cp&&cp.id===id?'cur':'off');
  $('#view').innerHTML=`<div class="card"><h2>🔥 Camino para valientes</h2><p class="sub" style="margin:0">Cada hilo es una frase útil que vuelve tres veces: <b>básico → medio → complejo</b>. Cuando llega lo difícil, la frase ya te suena. En cada capa practicas a la vez la frase, sus palabras, sus kanji y sus kana.</p></div>
    ${cp?`<a class="card vbig" href="#hilo/${cp.id}"><div class="label">Siguiente · ${esc(cp.hilo.titulo)} · capa ${cp.n} (${NIVC[cp.n-1].toLowerCase()})</div><div class="${isJa()?'jp':''}" lang="${LANG.id}" style="font-size:24px;font-weight:800;margin:6px 0">${esc(cp.jp)}</div><div class="sub" style="margin:0">${esc(cp.es)}</div></a>`:'<div class="card"><h3>¡Has recorrido todos los hilos! 🎉</h3><p class="sub">Puedes repetir cualquier capa.</p></div>'}
    <div class="card list vpath"><h3>El recorrido</h3><p class="sub">Los hilos se entrelazan: una frase vuelve más rica unos días después.</p>${HIL.orden.map((id,i)=>{const c=CAPA[id];if(!c)return '';const s=st(id);
      return `<a class="item ${s==='off'?'off':''}" href="#hilo/${id}"><span class="num" style="${s==='ok'?'background:var(--ok2);color:var(--ok)':s==='cur'?'background:var(--acc);color:#fff':''}">${s==='ok'?'✓':i+1}</span><span class="tx"><b class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(c.jp)}</b><small>${esc(c.hilo.titulo)} · ${NIVC[c.n-1]} · ${c.nivel}</small></span><span class="mut">${s==='off'?'🔒':'›'}</span></a>`}).join('')}</div>`}

function hilo(){vInit();const id=decodeURIComponent(location.hash.split('/')[1]||''),c=CAPA[id];if(!c)return valientes();
  const prev=c.n>1?c.hilo.capas[c.n-2]:null,viejo=new Set(prev?prev.piezas.map(p=>p.jp):[]),x=itemsCapa(c);
  const gs=c.gram.map(g=>GRAM.find(x=>x.id===g)).filter(Boolean);
  $('#view').innerHTML=`<p><a href="#valientes">‹ Camino para valientes</a></p>
    <div class="card"><div class="label">${esc(c.hilo.titulo)} · capa ${c.n} de ${c.hilo.capas.length} · ${NIVC[c.n-1]} · ${c.nivel}</div>
      <div style="display:flex;gap:10px;align-items:center;margin:8px 0"><button class="play" id="hpl" aria-label="Escuchar">🔊</button><div class="${isJa()?'jp':''}" lang="${LANG.id}" style="font-size:26px;font-weight:800">${esc(c.jp)}</div></div>
      ${rj(c.r)}<p style="margin:6px 0 0">${esc(c.es)}</p>
      <div class="label" style="margin-top:14px">Piezas${prev?' · en color, lo nuevo':''} (toca para oír)</div>
      <div class="pz">${c.piezas.map(p=>`<button class="${prev&&!viejo.has(p.jp)?'nuevo':''}" data-say="${esc(p.jp)}"><span class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(p.jp)}</span><small>${esc(p.es)}</small></button>`).join('')}</div></div>
    <div class="card"><h3>La espiral de este hilo</h3><ol class="spi">${c.hilo.capas.map((k,i)=>{const s=k.id===c.id?'cur':capaHecha(k.id)||i<c.n-1?'ok':'off';
      return `<li class="${s}"><span class="n">${i+1}</span><div>${s==='off'?`<span class="mut">🔒 ${NIVC[i]}: se desbloquea más adelante</span>`:`<a href="#hilo/${k.id}" class="${isJa()?'jp':''}" lang="${LANG.id}" style="text-decoration:none;color:inherit">${esc(k.jp)}</a><small>${NIVC[i]} · ${esc(k.es)}</small>`}</div></li>`}).join('')}</ol></div>
    ${gs.length?`<div class="card list"><h3>Gramática de esta capa</h3>${gs.map(g=>`<a class="item" href="#gp/${g.id}" style="display:flex;gap:10px;text-decoration:none;color:inherit;padding:6px 0"><span class="num">💡</span><span class="tx"><b class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(g.p)}</b><small>${esc(g.sig)} · ${g.nivel}</small></span></a>`).join('')}</div>`:''}
    <div class="card"><h3>Lo que se practica con ella</h3>
      ${x.kanji.length?`<div class="label">Kanji</div><div class="chips">${x.kanji.map(k=>`<a class="${isJa()?'jp':''}" lang="${LANG.id}" href="#car/${encodeURIComponent(k)}">${esc(k)} <small>${esc(ITEMS[k].sig||'')}</small></a>`).join('')}</div>`:''}
      ${x.pal.length?`<div class="label" style="margin-top:10px">Palabras</div><div class="chips">${x.pal.map(w=>`<a href="#pal/${encodeURIComponent(w)}"><span class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(ITEMS[w].kj||ITEMS[w].kana)}</span> · ${esc(ITEMS[w].es)}</a>`).join('')}</div>`:''}
      ${x.kana.length?`<div class="label" style="margin-top:10px">Kana</div><div class="chips">${x.kana.map(k=>`<a class="${isJa()?'jp':''}" lang="${LANG.id}" href="#car/${encodeURIComponent(k)}">${esc(k)}</a>`).join('')}</div>`:''}
      <div class="btns"><button class="pri" id="hpr">▶ Practicar esta capa</button><button id="hss">Sesión mezclada</button></div>
      <p class="sub" style="margin:8px 0 0">«Practicar» son unas preguntas sobre la frase. La sesión mezclada mete la frase${isJa()?', sus palabras, sus kanji y sus kana':' y lo que toca repasar'} en tus repasos.</p></div>`;
  const say=()=>speak(c.jp);$('#hpl').onclick=say;$$('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));say();
  $('#hpr').onclick=()=>prStart(capaQs(c),'#hilo/'+c.id,c.id);
  $('#hss').onclick=()=>{ST.hl[c.id]=ST.hl[c.id]||Date.now();save();const due=dueItems().slice(0,12).map(i=>i.id);startSession([c.id,...x.pal,...x.kanji.slice(0,3),...x.kana.slice(0,4),...due].filter((v,i,a)=>a.indexOf(v)===i))}}

/* ---------- preguntas de una capa ---------- */
const gap='<span class="gap">（　）</span>';
function capaQs(c){const all=Object.values(CAPA),otras=all.filter(x=>x.id!==c.id),qs=[],push=q=>{if(q)qs.push(q)};
  const prev=c.n>1?c.hilo.capas[c.n-2]:null,viejo=new Set(prev?prev.piezas.map(p=>p.jp):[]);
  const fin=`${esc(c.jp)} = ${esc(c.es)}`;
  if(hasVoice())push(mkQ('oido',`<div class="label">Escucha: ¿qué significa?</div><button class="play" id="xpl">🔊</button>`,c.es,shuffle(otras).map(x=>x.es),fin,c.id,{say:c.jp}));
  // la pieza que falta (mejor la nueva)
  const pi=c.piezas.length>1?(c.piezas.findIndex(p=>prev&&!viejo.has(p.jp))+1||Math.floor(Math.random()*c.piezas.length)+1)-1:-1;
  if(pi>=0){const ok=c.piezas[pi].jp,shown=c.piezas.map((p,i)=>i===pi?gap:esc(p.jp)).join(' ');
    push(mkQ('pieza',`<div class="label">¿Qué pieza falta?</div><div class="exq${isJa()?' jp':''}" lang="${LANG.id}">${shown}</div><div class="sub">${esc(c.es)}</div>`,ok,shuffle(otras.flatMap(x=>x.piezas.map(p=>p.jp))).filter(p=>p!==ok&&p.length>=Math.min(ok.length,3)),fin,c.id))}
  // el kanji o el kana, sin querer
  const sinQ=(ch,tipo)=>{const it=ITEMS[ch];const i=c.jp.indexOf(ch);const shown=esc(c.jp.slice(0,i))+gap+esc(c.jp.slice(i+1));
    const par=(it&&it.par||[]).filter(x=>ITEMS[x]&&ITEMS[x].kind===it.kind);const mismos=Object.values(ITEMS).filter(x=>it&&x.kind===it.kind&&x.c!==ch).map(x=>x.c);
    return mkQ(tipo,`<div class="label">${tipo==='kj'?'¿Qué kanji va aquí?':'¿Qué kana va aquí?'}</div><div class="exq${isJa()?' jp':''}" lang="${LANG.id}">${shown}</div>${rj(c.r)}<div class="sub">${esc(c.es)}</div>`,ch,[...shuffle(par),...shuffle(mismos)],`${esc(ch)}${it&&it.sig?' ('+esc(it.sig)+')':''} · ${fin}`,ITEMS[ch]?ch:c.id)};
  if(c.kanji.length)push(sinQ(pick(c.kanji),'kj'));if(c.kanji.length>2)push(sinQ(pick(c.kanji),'kj'));
  const kn=c.kana.filter(k=>/[ぁ-ゖァ-ヺ]/.test(k)&&ITEMS[k]);if(kn.length)push(sinQ(pick(kn),'kn'));
  // ¿cuál de las capas es? (distinguir la espiral)
  const hermanas=c.hilo.capas.filter(x=>x.id!==c.id).map(x=>x.jp);
  push(mkQ('cual',`<div class="label">¿Cómo se dice?</div><div class="exq">${esc(c.es)}</div>`,c.jp,[...hermanas,...shuffle(otras).map(x=>x.jp)],fin,c.id));
  // orden
  if(c.piezas.length>=3){const ch=c.piezas.map(p=>p.jp),perms=new Set();let n=0;while(perms.size<6&&n++<40){const s=shuffle(ch).join(' ');if(s!==c.jp)perms.add(s)}
    push(mkQ('orden',`<div class="label">¿Qué orden es el correcto?</div><div class="exq">${esc(c.es)}</div>`,c.jp,[...perms],`${esc(c.jp)} (${esc(c.r)})`,c.id))}
  // gramática de la capa
  for(const g of c.gram){const G=GRAM.find(x=>x.id===g);if(G)push(gQ(G,pick(G.ej)))}
  if(hasVoice()&&qs.length<8)push(mkQ('oido',`<div class="label">Escucha: ¿qué frase es?</div><button class="play" id="xpl">🔊</button>`,c.jp,[...hermanas,...shuffle(otras).map(x=>x.jp)],fin,c.id,{say:c.jp}));
  return qs.slice(0,9)}

/* ---------- gramática ---------- */
const NIVS=()=>[...new Set(GRAM.map(g=>g.nivel))];
function gQ(g,e){const ok=e.h,iv=NIVS().indexOf(g.nivel),lv=GRAM.filter(x=>NIVS().indexOf(x.nivel)<=iv);
  const shown=esc(e.jp.slice(0,e.i))+gap+esc(e.jp.slice(e.i+ok.length));
  const cand=shuffle(lv.flatMap(x=>x.ej.map(y=>y.h))).filter(h=>h!==ok);
  const near=cand.filter(h=>Math.abs(h.length-ok.length)<=2);
  return mkQ('gram',`<div class="label">¿Qué va en el hueco?</div><div class="exq${isJa()?' jp':''}" lang="${LANG.id}">${shown}</div>${rj(e.r)}<div class="sub">${esc(e.es)}</div>`,ok,[...near,...cand],`${esc(g.p)} · ${esc(e.jp)} = ${esc(e.es)}`,g.id+'#'+e.i+e.jp)}
function gramHtml(){if(!GRAM.length)return '';const por=lv=>GRAM.filter(g=>g.nivel===lv);
  return `<div class="card"><h3>Puntos de gramática</h3><p class="sub" style="margin:0">Todo el temario de ${NIVS().join(' y ')}, cada punto con sus ejemplos y su práctica.</p>
    <div class="btns">${NIVS().map((l,i)=>`<button data-gl="${l}" class="${i===0?'pri':''}">Practicar ${l} (10)</button>`).join('')}</div></div>
    ${NIVS().map((lv,i)=>`<details class="card list" ${i===0?'open':''}><summary><h3 style="display:inline">${lv} · ${por(lv).length} puntos</h3></summary>${por(lv).map(g=>`<a class="item" href="#gp/${g.id}"><span class="num">${+g.id.split('-')[1]}</span><span class="tx"><b class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(g.p)}</b><small>${esc(g.sig)}</small></span><span class="mut">›</span></a>`).join('')}</details>`).join('')}
    <div class="card"><h3>Píldoras</h3><p class="sub" style="margin:0">Explicaciones cortas, una por lección.</p></div>`}
function bindGram(){$$('[data-gl]').forEach(b=>b.onclick=()=>{const lv=b.dataset.gl,pool=GRAM.filter(g=>NIVS().indexOf(g.nivel)<=NIVS().indexOf(lv));
  const qs=shuffle(pool).slice(0,10).map(g=>gQ(g,pick(g.ej))).filter(Boolean);prStart(qs,'#gramatica')})}
function gp(){const id=location.hash.split('/')[1],g=GRAM.find(x=>x.id===id);if(!g){location.hash='gramatica';return}
  const l=LESS.find(x=>x.id===g.les),hs=Object.values(CAPA).filter(c=>c.gram.includes(g.id));
  const i=GRAM.indexOf(g),ant=GRAM[i-1],sig=GRAM[i+1];
  $('#view').innerHTML=`<p><a href="#gramatica">‹ Gramática</a></p><div class="card"><div class="label">${g.nivel} · punto ${+g.id.split('-')[1]}</div><div class="gpat${isJa()?' jp':''}" lang="${LANG.id}">${esc(g.p)}</div><p style="font-size:18px;margin:6px 0">${esc(g.sig)}</p><p class="sub" style="margin:0">${esc(g.uso)}</p></div>
    <div class="card"><h3>Ejemplos</h3>${g.ej.map(e=>`<div class="ex"><button class="play" data-say="${esc(e.jp)}">🔊</button><div><div style="font-size:19px;font-weight:600"><span class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(e.jp.slice(0,e.i))}<b style="color:var(--acc)">${esc(e.h)}</b>${esc(e.jp.slice(e.i+e.h.length))}</span></div>${rj(e.r)}<div class="mut">${esc(e.es)}</div></div></div>`).join('')}
      <div class="btns"><button class="pri" id="gpr">▶ Practicar este punto</button></div></div>
    ${l||hs.length?`<div class="card list"><h3>Dónde lo usas</h3>${l?`<a class="item" href="#leccion/${l.id}" style="display:flex;gap:10px;text-decoration:none;color:inherit;padding:6px 0"><span class="num">🎧</span><span class="tx"><b>${esc(l.titulo)}</b><small>Lección ${l.nivel}</small></span></a>`:''}${hs.map(c=>`<a class="item" href="#hilo/${c.id}" style="display:flex;gap:10px;text-decoration:none;color:inherit;padding:6px 0"><span class="num">🔥</span><span class="tx"><b class="${isJa()?'jp':''}" lang="${LANG.id}">${esc(c.jp)}</b><small>${esc(c.hilo.titulo)} · capa ${c.n}</small></span></a>`).join('')}</div>`:''}
    <div class="btns">${ant?`<a class="card" href="#gp/${ant.id}" style="flex:1;margin:0;text-decoration:none;color:inherit;font-size:14px">‹ ${esc(ant.p)}</a>`:''}${sig?`<a class="card" href="#gp/${sig.id}" style="flex:1;margin:0;text-decoration:none;color:inherit;font-size:14px;text-align:right">${esc(sig.p)} ›</a>`:''}</div>`;
  $$('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));bindRj();
  $('#gpr').onclick=()=>{const otros=shuffle(GRAM.filter(x=>x.nivel===g.nivel&&x.id!==g.id)).slice(0,3);
    prStart([...g.ej.map(e=>gQ(g,e)),...otros.map(o=>gQ(o,pick(o.ej)))].filter(Boolean),'#gp/'+g.id)}}

/* práctica con corrección al momento (usa la pantalla del examen) */
function prStart(qs,from,capa){qs=(qs||[]).filter(Boolean);if(qs.length<3){toast('Todavía hay poco para practicar aquí');return}
  EXM={modo:'prac',lv:'todo',vel:'',qs,i:0,ans:[],t0:Date.now(),from,capa};location.hash='examen';if(location.hash==='#examen')examen()}

/* tarjeta en Hoy */
function valCard(){vInit();if(!HIL.orden.length)return '';const cp=capaSig(),n=HIL.orden.filter(capaHecha).length;
  return cp?`<a class="card vbig" href="#hilo/${cp.id}"><div class="label">🔥 Camino para valientes · ${n}/${HIL.orden.length}</div><div class="${isJa()?'jp':''}" lang="${LANG.id}" style="font-size:22px;font-weight:800;margin:6px 0">${esc(cp.jp)}</div><div class="sub" style="margin:0">${esc(cp.hilo.titulo)} · capa ${cp.n} (${NIVC[cp.n-1].toLowerCase()}) · también entra en tu sesión de hoy</div></a>`:''}

/* una frase de hilo nueva se presenta oyéndola y entendiéndola, no pidiendo decirla de memoria */
function vPatch(){if(typeof exFor!=='function'||exFor.v)return;const base=exFor;exFor=function(it){if(it&&it.les==='hilo'&&pr(it.id).s===0)return hasVoice()?'fa2s':'fr2s';return base(it)};exFor.v=1}

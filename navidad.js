/* =====================================================================
   Italiano · Repaso de Navidad: ruta de 12 sesiones con práctica, los 200 verbos
   con su presente completo y los números del 0 al 100.
   Datos: data/it/navidad.json y data/it/verbos.json (solo existen en italiano)
   ===================================================================== */
let NAV=null,VERB=null,A2R=null;
const PERS=['io','tu','lui/lei','noi','voi','loro'];
async function navLoad(base){NAV=null;VERB=null;A2R=null;if(typeof vPatch==='function')vPatch();
  const [n,v,a]=await Promise.all([getJSON(base+'navidad.json').catch(()=>null),getJSON(base+'verbos.json').catch(()=>null),getJSON(base+'a2.json').catch(()=>null)]);
  if(n&&n.sesiones)NAV=n;if(v&&v.verbos)VERB=v;if(a&&a.sesiones)A2R=a}
/* rutas: el repaso de Navidad (A1) y la ruta A2 comparten pantallas */
const RUTAS={nav:{d:()=>NAV,base:'navidad',ses:'ns',e:'🎄'},a2:{d:()=>A2R,base:'a2',ses:'a2s',e:'🚀'}};
const IMPVP=['tu','noi','voi','Lei'];
const hechaR=(k,n)=>!!(ST.hl&&ST.hl[k+'-'+n]);
const navHecha=n=>!!(ST.hl&&ST.hl['nav-'+n]);
const vb=l=>VERB&&VERB.verbos.find(v=>v.lema===l);

/* ---------- preguntas ---------- */
function qConj(v,p,t){if(!v)return null;const F=t?(v.t&&v.t[t]):v.f;if(!F)return null;const P=t==='impv'?IMPVP:PERS;p=p??Math.floor(Math.random()*F.length);const ok=F[p];
  const otrosT=t?Object.entries(v.t).filter(([k])=>k!==t&&k!=='impv').map(([,x])=>x[p]):[];
  const otros=VERB.verbos.filter(x=>x!==v&&(t?x.t&&x.t[t]:x.patron===v.patron)).map(x=>t?x.t[t][p]:x.f[p]);
  const nt=t?' · '+VERB.tiempos[t]:'';
  return mkQ('conj',`<div class="label">¿Cómo se conjuga?${esc(nt)}</div><div class="exq"><span class="mut">${P[p]}</span> + <b>${esc(v.lema)}</b></div><div class="sub">${esc(v.es)}</div>`,ok,[...shuffle(F.filter((f,i)=>i!==p&&f!==ok)),...shuffle(otrosT),...shuffle(otros)],`${esc(v.lema)}${esc(nt)}: ${F.map((f,i)=>P[i]+' '+esc(f)).join(' · ')}`,null,{dice:ok})}
function qVerboEs(v){if(!v)return null;return mkQ('vbes',`<div class="label">¿Qué significa?</div><div class="exq">${esc(v.lema)}</div>`,v.es,shuffle(VERB.verbos.filter(x=>x!==v)).map(x=>x.es),`${esc(v.lema)} = ${esc(v.es)}`,null,{dice:v.lema})}
function qForma(v){if(!v)return null;const p=Math.floor(Math.random()*6),f=v.f[p];const ok=PERS[p];
  return mkQ('forma',`<div class="label">¿Qué persona es?</div><div class="exq">${esc(f)}</div><div class="sub">${esc(v.lema)} · ${esc(v.es)}</div>`,ok,PERS.filter((x,i)=>x!==ok&&v.f[i]!==f),`${esc(f)} = ${ok} de ${esc(v.lema)}`,null,{dice:f})}
function qHueco(h){const i=h.t.indexOf('['),j=h.t.indexOf(']'),ok=h.t.slice(i+1,j),txt=h.t.replace(/[\[\]]/g,'');
  return mkQ('hueco',`<div class="label">¿Qué va en el hueco?</div><div class="exq">${esc(h.t.slice(0,i))}<span class="gap">（　）</span>${esc(h.t.slice(j+1))}</div><div class="sub">${esc(h.es)}</div>`,ok,shuffle(h.op.slice(1)),`${esc(txt)} = ${esc(h.es)}`,null,{dice:txt})}
function qNum(){const n=Math.floor(Math.random()*101),it=NAV.numeros[n],m=Math.random();
  const cerca=shuffle([n+1,n-1,n+10,n-10,n+2,(n%10)*10+Math.floor(n/10)].filter(x=>x>=0&&x<=100&&x!==n));
  if(m<.4)return mkQ('num',`<div class="label">¿Cómo se dice?</div><div class="exq" style="font-size:40px">${n}</div>`,it,cerca.map(x=>NAV.numeros[x]),`${n} = ${it}`,null,{dice:it});
  if(m<.7&&hasVoice())return mkQ('numo',`<div class="label">Escucha: ¿qué número es?</div><button class="play" id="xpl">🔊</button>`,String(n),cerca.map(String),`${n} = ${it}`,null,{say:it});
  return mkQ('numl',`<div class="label">¿Qué número es?</div><div class="exq">${esc(it)}</div>`,String(n),cerca.map(String),`${it} = ${n}`,null,{dice:it})}
function qPrep(){const ps=Object.keys(NAV.prep),p=pick(ps),a=pick(Object.keys(NAV.prep[p])),ok=NAV.prep[p][a];
  return mkQ('prep',`<div class="label">Preposición + artículo</div><div class="exq">${p} + ${a}</div>`,ok,shuffle([...Object.values(NAV.prep[p]),...ps.map(x=>NAV.prep[x][a])]),`${p} + ${a} = ${esc(ok)}`,null,{dice:ok})}
const ARTS=['il','lo',"l'",'la','i','gli','le'];
function qArt(){const pal=Object.values(ITEMS).filter(x=>x.kind==='pal'&&/^(il|lo|la|i|gli|le|l') ?\S/.test(x.w||'')&&!/\(/.test(x.w));
  const w=pick(pal);if(!w)return null;const m=w.w.match(/^(il|lo|la|i|gli|le|l')\s?(.+)$/);const ok=m[1];
  return mkQ('art',`<div class="label">¿Qué artículo lleva?</div><div class="exq">… ${esc(m[2])}</div><div class="sub">${esc(w.es)}</div>`,ok,shuffle(ARTS.filter(a=>a!==ok)),`${esc(w.w)} = ${esc(w.es)}`,w.id,{dice:w.w})}
function qVoc(temas){const pal=Object.values(ITEMS).filter(x=>x.kind==='pal'&&(!temas||!temas.length||temas.includes(x.tema)));const w=pick(pal);if(!w)return null;
  const otras=shuffle(Object.values(ITEMS).filter(x=>x.kind==='pal'&&x!==w&&(x.tema===w.tema||Math.random()<.2)));
  const r=Math.random();
  if(r<.45)return mkQ('voc',`<div class="label">¿Qué significa?</div><div class="exq">${esc(w.w)}</div>`,w.es,otras.map(x=>x.es),`${esc(w.w)} = ${esc(w.es)}`,w.id,{dice:w.w});
  if(r<.75||!hasVoice())return mkQ('voci',`<div class="label">¿Cómo se dice en italiano?</div><div class="exq">${esc(w.es)}</div>`,w.w,otras.map(x=>x.w),`${esc(w.w)} = ${esc(w.es)}`,w.id,{dice:w.w});
  return mkQ('voco',`<div class="label">Escucha: ¿qué significa?</div><button class="play" id="xpl">🔊</button>`,w.es,otras.map(x=>x.es),`${esc(w.w)} = ${esc(w.es)}`,w.id,{say:w.w})}
function qFrase(s){const l=LESS.find(x=>x.id===s.les);if(!l)return null;const f=pick(l.frases);const otras=LESS.filter(x=>x.id.startsWith('it-')).flatMap(x=>x.frases).filter(x=>x!==f);
  return Math.random()<.5&&hasVoice()?mkQ('fro',`<div class="label">Escucha: ¿qué significa?</div><button class="play" id="xpl">🔊</button>`,f.es,shuffle(otras).map(x=>x.es),`${esc(f.jp)} = ${esc(f.es)}`,f.id,{say:f.jp})
    :mkQ('frs',`<div class="label">¿Cómo se dice?</div><div class="exq">${esc(f.es)}</div>`,f.jp,shuffle(otras).map(x=>x.jp),`${esc(f.jp)} = ${esc(f.es)}`,f.id,{dice:f.jp})}
function verbosDe(s){const V=VERB.verbos,r=s.verb;
  if(Array.isArray(r))return r.map(vb).filter(Boolean);
  if(r==='regular')return V.filter(v=>/^regular/.test(v.patron)&&(v.prio||['parlare','prendere','dormire','capire','finire','abitare','studiare','lavorare'].includes(v.lema)));
  if(r==='irregular')return ['essere','avere','fare','stare','andare','venire','dire','dare','uscire','bere','rimanere','tenere'].map(vb).filter(Boolean);
  if(r==='modales')return ['volere','potere','dovere','sapere','piacere','ringraziare'].map(vb).filter(Boolean);
  if(r==='prio')return V.filter(v=>v.prio);return []}
function navQs(s){const qs=[],add=(f,k)=>{for(let i=0,t=0;i<k&&t<k*6;t++){const q=f();if(q&&!qs.some(x=>x.enun===q.enun)){qs.push(q);i++}}};
  const vs=VERB?verbosDe(s):[];
  if(s.tiempo){const tv=VERB.verbos.filter(v=>v.t&&v.t[s.tiempo]);add(()=>qConj(pick(tv),null,s.tiempo),4);add(()=>qHueco(pick(s.huecos)),4);add(()=>qVoc(s.voc),1);add(()=>qFrase(s),1);return shuffle(qs).slice(0,10)}
  if(s.les&&s.les.startsWith('it-a')){add(()=>qHueco(pick(s.huecos)),6);add(()=>qVoc(s.voc),2);add(()=>qFrase(s),2);return shuffle(qs).slice(0,10)}
  if(s.n===3){add(qNum,8);add(()=>qFrase(s),2)}
  else if(s.n===2){add(qArt,7);add(()=>qVoc(s.voc),2);add(()=>qFrase(s),1)}
  else if(s.n===9){add(()=>qHueco(pick(s.huecos)),5);add(qPrep,4);add(()=>qFrase(s),1)}
  else if(s.n===12){add(()=>qConj(pick(vs)),3);add(()=>qHueco(pick(NAV.sesiones.flatMap(x=>x.huecos))),3);add(qNum,1);add(qPrep,1);add(()=>qVoc(),1);add(()=>qFrase(s),1)}
  else{if(s.huecos.length)add(()=>qHueco(pick(s.huecos)),5);if(vs.length)add(()=>Math.random()<.75?qConj(pick(vs)):qForma(pick(vs)),s.huecos.length?3:6);
    if(s.voc.length)add(()=>qVoc(s.voc),vs.length?2:5);if(vs.length&&!s.huecos.length&&!s.voc.length)add(()=>qVerboEs(pick(vs)),2);add(()=>qFrase(s),2)}
  return shuffle(qs).slice(0,10)}

/* ---------- vistas ---------- */
function rutaV(k){mInit();const R=RUTAS[k],D=R.d();if(!D){location.hash='hoy';return}const sig=D.sesiones.find(s=>!hechaR(k,s.n));
  $('#view').innerHTML=`<div class="card"><h2>${R.e} ${esc(D.titulo)}</h2><p class="sub" style="margin:0">${esc(D.consejo)}</p>
    <div class="btns"><button class="pri" onclick="location.hash='verbos'">📘 Los 200 verbos</button>${k==='nav'?`<button onclick="location.hash='numeros'">🔢 Números 0–100</button><button onclick="location.hash='a2'">🚀 Ruta A2</button>`:`<button onclick="location.hash='valientes'">🔥 Espirales</button><button onclick="location.hash='navidad'">🎄 Repaso A1</button>`}</div></div>
    <div class="card list">${D.sesiones.map(s=>{const ok=hechaR(k,s.n),cur=sig&&sig.n===s.n;
      return `<a class="item" href="#${R.ses}/${s.n}"><span class="num" style="${ok?'background:var(--ok2);color:var(--ok)':cur?'background:var(--acc);color:#fff':''}">${ok?'✓':s.n}</span><span class="tx"><b>${esc(s.titulo)}</b><small>${esc(s.recuperar)}</small></span><span class="mut">›</span></a>`}).join('')}</div>`}
function sesV(k){mInit();const R=RUTAS[k],D=R.d(),n=+location.hash.split('/')[1],s=D&&D.sesiones.find(x=>x.n===n);if(!s)return rutaV(k);
  const l=LESS.find(x=>x.id===s.les),vs=VERB?(s.tiempo?VERB.verbos.filter(v=>v.t&&v.t[s.tiempo]):verbosDe(s)):[];
  $('#view').innerHTML=`<p><a href="#${R.base}">‹ ${esc(D.titulo)}</a></p><div class="card"><div class="label">Sesión ${n} de ${D.sesiones.length}${hechaR(k,n)?' · ✓ hecha':''}</div><h2 style="margin:4px 0">${esc(s.titulo)}</h2><p class="sub" style="margin:0">Recupera de memoria: <b>${esc(s.recuperar)}</b></p>
    <div class="btns"><button class="pri" id="npr">▶ Practicar (10 preguntas)</button></div></div>
    <div class="card list"><a class="item" href="#pildora/${s.pild}"><span class="num">💡</span><span class="tx"><b>La explicación</b><small>${esc((PILLS[s.pild]||{}).titulo||'')}</small></span><span class="mut">›</span></a>
      ${l?`<a class="item" href="#leccion/${l.id}"><span class="num">🎧</span><span class="tx"><b>Escuchar y repetir</b><small>${l.frases.length} frases de la sesión</small></span><span class="mut">›</span></a>`:''}
      ${k==='nav'&&n===3?`<a class="item" href="#numeros"><span class="num">🔢</span><span class="tx"><b>Números del 0 al 100</b><small>Tabla con audio</small></span><span class="mut">›</span></a>`:''}</div>
    ${vs.length?`<div class="card"><h3>Verbos de esta sesión${s.tiempo?' · '+esc(VERB.tiempos[s.tiempo]):''}</h3><div class="chips">${vs.map(v=>`<a href="#vb/${encodeURIComponent(v.lema)}">${v.prio?'★ ':''}${esc(v.lema)} <small>${esc(s.tiempo?v.t[s.tiempo][0]:v.es)}</small></a>`).join('')}</div></div>`:''}`;
  $('#npr').onclick=()=>prStart(navQs(s),'#'+R.ses+'/'+n,k+'-'+n)}
function navidad(){rutaV('nav')}
function ns(){sesV('nav')}
function verbos(){mInit();if(!VERB){location.hash='hoy';return}const q=(location.hash.split('/')[1]||'');
  const por=t=>VERB.verbos.filter(v=>v.tema===t.id);
  $('#view').innerHTML=`<p><a href="#navidad">‹ Repaso de Navidad</a></p><div class="card"><h2>📘 Los 200 verbos</h2><p class="sub" style="margin:0">Presente de indicativo completo. ★ son los 40 prioritarios: empieza por ellos.</p>
    <div class="btns"><button class="pri" id="vp40">Practicar los 40 ★</button><button id="vpall">Practicar todos</button>${VERB.tiempos?'<button id="vpa2">🚀 Tiempos A2 de los 40 ★</button>':''}</div></div>
    ${VERB.temas.map(t=>`<details class="card list" ${t.id==='base'?'open':''}><summary><h3 style="display:inline">${esc(t.titulo)} · ${por(t).length}</h3></summary>${por(t).sort((a,b)=>b.prio-a.prio).map(v=>`<a class="item" href="#vb/${encodeURIComponent(v.lema)}"><span class="num">${v.prio?'★':''}</span><span class="tx"><b>${esc(v.lema)}</b><small>${esc(v.es)} · ${esc(v.f[0])}, ${esc(v.f[1])}, ${esc(v.f[2])}…</small></span><span class="mut">›</span></a>`).join('')}</details>`).join('')}`;
  $('#vp40').onclick=()=>prStart(Array.from({length:12},()=>qConj(pick(VERB.verbos.filter(v=>v.prio)))).filter(Boolean),'#verbos');
  if($('#vpa2'))$('#vpa2').onclick=()=>prStart(Array.from({length:12},()=>{const v=pick(VERB.verbos.filter(v=>v.t));return qConj(v,null,pick(Object.keys(v.t)))}).filter(Boolean),'#verbos');
  $('#vpall').onclick=()=>prStart(Array.from({length:12},()=>Math.random()<.7?qConj(pick(VERB.verbos)):qVerboEs(pick(VERB.verbos))).filter(Boolean),'#verbos')}
function vbv(){mInit();const l=decodeURIComponent(location.hash.split('/')[1]||''),v=vb(l);if(!v)return verbos();
  $('#view').innerHTML=`<p><a href="#verbos">‹ Los 200 verbos</a></p><div class="card"><div class="label">${v.prio?'★ prioritario · ':''}${esc(v.patron)}</div>
    <div style="display:flex;gap:10px;align-items:center;margin:6px 0"><button class="play" data-say="${esc(v.lema)}">🔊</button><h2 style="margin:0">${esc(v.lema)}</h2></div><p style="margin:0">${esc(v.es)}</p>
    <table style="margin-top:12px">${v.f.map((f,i)=>`<tr><td class="mut" style="width:70px">${PERS[i]}</td><td><b style="font-size:19px">${esc(f)}</b></td><td style="width:44px"><button class="play" data-say="${esc(f)}" style="width:36px;height:36px">🔊</button></td></tr>`).join('')}</table>
    <div class="btns"><button class="pri" id="vpr">▶ Practicar este verbo</button><button id="vtodo">Oír las 6 formas</button></div></div>
    ${v.t?Object.entries(v.t).map(([t,F])=>{const P=t==='impv'?IMPVP:PERS;return `<details class="card"><summary><h3 style="display:inline">🚀 ${esc(VERB.tiempos[t])}</h3> <span class="mut">${esc(F[0])}…</span></summary><table style="margin-top:8px">${F.map((f,i)=>`<tr><td class="mut" style="width:70px">${P[i]}</td><td><b style="font-size:18px">${esc(f)}</b></td><td style="width:44px"><button class="play" data-say="${esc(f)}" style="width:36px;height:36px">🔊</button></td></tr>`).join('')}</table><div class="btns"><button data-vt="${t}">Practicar ${esc(VERB.tiempos[t].toLowerCase())}</button></div></details>`}).join(''):''}`;
  $$('[data-vt]').forEach(b=>b.onclick=()=>{const t=b.dataset.vt,F=v.t[t];prStart(shuffle(F.map((_,p)=>qConj(v,p,t))).filter(Boolean),'#vb/'+encodeURIComponent(v.lema))});
  $$('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));
  $('#vtodo').onclick=()=>speak(v.f.join(', '),.85);
  $('#vpr').onclick=()=>prStart([...shuffle([0,1,2,3,4,5]).map(p=>qConj(v,p)),qForma(v),qForma(v)].filter(Boolean),'#vb/'+encodeURIComponent(v.lema))}
function numeros(){mInit();if(!NAV){location.hash='hoy';return}
  $('#view').innerHTML=`<p><a href="#ns/3">‹ Sesión 3</a></p><div class="card"><h2>🔢 Números del 0 al 100</h2><p class="sub" style="margin:0">Toca un número para oírlo. Fíjate en ventuno/ventotto (pierden la vocal) y en -tré con acento.</p>
    <div class="btns"><button class="pri" id="npr">Practicar (10)</button></div></div>
    <div class="card"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px">${NAV.numeros.map((t,i)=>`<button data-say="${esc(t)}" style="text-align:left;min-height:44px;padding:6px 10px"><b>${i}</b> <span class="mut">${esc(t)}</span></button>`).join('')}</div></div>`;
  $$('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));$('#npr').onclick=()=>prStart(Array.from({length:10},qNum).filter(Boolean),'#numeros')}

/* tarjeta en Hoy (solo italiano) */
function navCard(){if(!NAV&&!A2R)return '';mInit();let h='';
  for(const k of ['nav','a2']){const R=RUTAS[k],D=R.d();if(!D)continue;const sig=D.sesiones.find(s=>!hechaR(k,s.n)),c=D.sesiones.filter(s=>hechaR(k,s.n)).length;
    if(k==='nav'&&!sig)continue;
    h+=`<a class="card vbig" href="${sig?'#'+R.ses+'/'+sig.n:'#'+R.base}"><div class="label">${R.e} ${esc(D.titulo)} · ${c}/${D.sesiones.length}</div><div style="font-size:20px;font-weight:800;margin:6px 0">${sig?esc(sig.n+'. '+sig.titulo):'¡Ruta completa! Repite la que quieras'}</div><div class="sub" style="margin:0">${sig?'Recupera: '+esc(sig.recuperar):''}</div></a>`}
  return h}
if(typeof MODV!=='undefined')Object.assign(MODV,{a2:()=>rutaV('a2'),a2s:()=>sesV('a2'),navidad:()=>navidad(),ns:()=>ns(),verbos:()=>verbos(),vb:()=>vbv(),numeros:()=>numeros()});

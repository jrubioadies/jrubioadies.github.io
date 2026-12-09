{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LANGS=['es','en','fr','pt','it'],M=window.M100L;
const S={get(k,d){try{const v=localStorage.getItem('m100.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('m100.'+k,JSON.stringify(v))}catch(e){}}};
const p2=n=>String(n).padStart(2,'0');
const storeOK=(()=>{try{localStorage.setItem('m100.ok','1');return localStorage.getItem('m100.ok')==='1'}catch(e){return false}})();
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const DMAP={o:'0',O:'0',D:'0','°':'0',l:'1',I:'1',i:'1','|':'1','!':'1',z:'2',Z:'2',s:'5',S:'5',G:'6',b:'6',T:'7',B:'8',g:'9',q:'9'};
const toDig=s=>[...String(s).normalize('NFKC')].map(c=>/[0-9]/.test(c)?c:(DMAP[c]||'')).join('');
const fmt=s=>Math.floor(s/60)+':'+p2(Math.floor(s%60));
const rnd=n=>Math.floor(Math.random()*n);
const fine=matchMedia('(pointer:fine)').matches;
const plain=s=>s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const SRC=['https://pmc.ncbi.nlm.nih.gov/articles/PMC7929507','https://www.scientificamerican.com/article/dont-forget-you-too-can-acquire-a-super-memory/','https://pmc.ncbi.nlm.nih.gov/articles/PMC11103094/','https://pubmed.ncbi.nlm.nih.gov/35984306/','https://pubmed.ncbi.nlm.nih.gov/39070254/','https://pubmed.ncbi.nlm.nih.gov/25786262/','https://pubmed.ncbi.nlm.nih.gov/37252983/','https://pubmed.ncbi.nlm.nih.gov/22747190/','https://pmc.ncbi.nlm.nih.gov/articles/PMC2832285','https://pmc.ncbi.nlm.nih.gov/articles/PMC3041121','https://link.springer.com/10.1007/s10648-020-09572-8'];

/* ---------- IDIOMA ---------- */
function pickLang(){let q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
 if(LANGS.includes(q))return q;const s=S.get('lang',null);if(LANGS.includes(s))return s;
 const n=(navigator.languages||[navigator.language||'es']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>LANGS.includes(x));return n||'es'}
let lang='es',L=M.es;
const K=k=>lang==='es'?k:lang+'.'+k;
const T=(k,v)=>{let s=(L.ui[k]!=null?L.ui[k]:M.es.ui[k])||'';if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};

/* Decodificador del Sistema Mayor por idioma (por escritura) */
const SING={s:'0',z:'0',t:'1',d:'1',n:'2',m:'3',r:'4',l:'5',j:'6',k:'7',q:'7',f:'8',v:'8',p:'9',b:'9'};
const RX={
 en:[['tch','6'],['sh','6'],['ch','6'],['th','1'],['ph','8'],['ck','7'],['gh',''],['qu','7'],['x','70'],['c(?=[eiy])','0'],['c','7'],['g(?=[eiy])','6'],['g','7']],
 fr:[['ch','6'],['ph','8'],['qu','7'],['gu(?=[eiy])','7'],['gn','2'],['§','0'],['c(?=[eiy])','0'],['c','7'],['g(?=[eiy])','6'],['g','7'],['x','70']],
 pt:[['ch','6'],['nh','2'],['lh','5'],['qu','7'],['gu(?=[ei])','7'],['§','0'],['c(?=[ei])','0'],['c','7'],['g(?=[ei])','6'],['g','7'],['x','6']],
 it:[['sc(?=[ei])','6'],['ch','7'],['gh','7'],['gn','2'],['gl(?=i)','5'],['c(?=[ei])','6'],['c','7'],['g(?=[ei])','6'],['g','7'],['qu','7'],['x','70']]};
for(const k in RX)RX[k]=RX[k].map(([p,d])=>[new RegExp(p,'y'),d]);
const strip=w=>String(w).toLowerCase().replace(/ç/g,'§').normalize('NFD').replace(/[̀-ͯ]/g,'');
function dec(w){w=strip(w);const o=[];
 if(lang==='es'){for(let i=0;i<w.length;i++){const c=w[i],n=w[i+1]||'';if(c==='c'&&n==='h'){o.push(['ch','6']);i++}else if(c==='l'&&n==='l'){o.push(['ll','5']);i++}else if(c==='r'&&n==='r'){o.push(['rr','4']);i++}else if(c==='c')o.push(['c',/[ei]/.test(n)?'0':'7']);else if(c==='g')o.push(['g',/[ei]/.test(n)?'6':'7']);else if(c==='§')o.push(['ç','0']);else if(SING[c])o.push([c,SING[c]])}return o}
 w=w.replace(/([a-z§])\1+/g,'$1');let i=0;
 while(i<w.length){let hit=false;for(const [re,d] of RX[lang]){re.lastIndex=i;const m=re.exec(w);if(m&&m[0].length){if(d)o.push([m[0].replace('§','ç'),d]);i+=m[0].length;hit=true;break}}
  if(!hit){if(SING[w[i]])o.push([w[i],SING[w[i]]]);i++}}return o}
const code=w=>dec(w).map(x=>x[1]).join('');

/* ---------- ESTADO POR IDIOMA ---------- */
let W0=[],words=[],ALT=[],loci=[],text='',chunks=[],tm=new Set(),tbest={},box=[],times=[],rbest=0,rq=null;
function logIt(type,x){const Lg=S.get('log',[]),n=new Date();Lg.push(Object.assign({d:today(),h:p2(n.getHours())+':'+p2(n.getMinutes()),type,lang},x||{}));if(Lg.length>600)Lg.splice(0,Lg.length-600);S.set('log',Lg)}

function applyUI(){document.documentElement.lang=lang;
 $$('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));$$('[data-h]').forEach(e=>e.innerHTML=T(e.dataset.h));
 $$('[data-tp]').forEach(e=>e.placeholder=T(e.dataset.tp));$$('[data-ta]').forEach(e=>e.setAttribute('aria-label',T(e.dataset.ta)));
 document.title=T('app');const md=$('meta[name=description]');if(md)md.content=T('meta');
 $('#langs').innerHTML=LANGS.map(l=>'<button data-lang="'+l+'" class="'+(l===lang?'on':'')+'" title="'+M[l].name+'" aria-pressed="'+(l===lang)+'">'+M[l].code+'</button>').join('');
 $('#gBody').innerHTML=L.guide+'<ul class="small">'+L.src.map((s,i)=>'<li><a href="'+SRC[i]+'" target="_blank" rel="noopener">'+s+'</a></li>').join('')+'</ul>';
 $('#rCards').innerHTML=L.rules.map(r=>'<div class="rule"><b>'+r[0]+'</b><div class="s">'+r[1]+'</div><div class="t">'+r[2]+'</div></div>').join('');
 $('#cKey').innerHTML=L.rules.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('');
 $('#rHide').textContent=$('#rCards').classList.contains('hid')?T('show_tab'):T('hide_tab')}

function loadLang(l){lang=l;L=M[l];S.set('lang',l);
 W0=L.words.split(' ');words=S.get(K('words'),null);if(!Array.isArray(words)||words.length!==100)words=W0.slice();
 ALT=L.alt?L.alt.split('|').map(s=>s?s.split(','):[]):[];
 loci=S.get(K('loci'),null);if(!Array.isArray(loci)||!loci.length)loci=L.loci.slice();
 text=S.get(K('text'),L.text);chunks=split(text);ci=0;tm=new Set(S.get(K('tmast'),[]));tbest=S.get(K('tbest'),{});
 box=S.get(K('box'),null);if(!Array.isArray(box)||box.length!==100)box=Array(100).fill(0);times=S.get(K('times'),[]);rbest=S.get(K('rbest'),0);rstreak=0;rq=null;
 applyUI();$('#lIn').value=loci.join('\n');$('#tSrc').value=text;lc();
 editGrid();bars();card();levels();reset();renderText();rDone();$('#rBest').textContent=rbest;$('#rStreak').textContent=0;$('#rMeter').style.width='0';rNew();$('#cLast').hidden=true;if($('#cAltBox').open)altGrid();route()}
$('#langs').addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b&&b.dataset.lang!==lang){loadLang(b.dataset.lang);try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch(err){}}});

/* ---------- HOY ---------- */
function curWeek(){let st=S.get('start',null);if(!st){st=today();S.set('start',st)}const [y,m,d]=st.split('-').map(Number);const diff=Math.floor((new Date().setHours(0,0,0,0)-new Date(y,m-1,d).getTime())/864e5);return Math.min(8,Math.max(1,Math.floor(diff/7)+1))}
function streak(dates){const set=new Set(dates);let n=0;const d=new Date();if(!set.has(today()))d.setDate(d.getDate()-1);for(;;){const k=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());if(set.has(k)){n++;d.setDate(d.getDate()-1)}else break}return n}
function renderPlan(){const w=curWeek(),P=L.plan[w-1];$('#pWeek').textContent=T('week_of',{w});$('#pPhase').textContent=P[0];
 $('#pTasks').innerHTML=P[1].map((t,i)=>'<li><b>'+(i+1)+'</b><span>'+t+'</span></li>').join('');$('#pGoal').textContent=T('week_goal',{g:P[2]});
 const best=S.get('best',{});let rec=0;for(const n in best)if(best[n].ok===+n&&+n>rec)rec=+n;
 const dom=box.filter(b=>b>=4).length,Lg=S.get('log',[]),dates=[...new Set(Lg.map(x=>x.d))],tmx=Object.keys(tbest).filter(k=>k[0]!=='c').length;
 $('#pWarn').hidden=storeOK;
 $('#pStats').innerHTML=[[S.get(K('rdone'),null)?'✓':rbest+'/20',T('st_rules')],[rec,T('st_rec')],[dom+'/100',T('st_dom')],[tm.size+'/'+chunks.length,T('st_txt',{n:tmx})],[dates.length,T('st_days')],[streak(dates),T('st_streak')]].map(s=>'<div class="stat"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>').join('');
 const bar=(lab,v)=>'<div class="b"><span>'+lab+'</span><span><i class="'+(v===100?'full':'')+'" style="width:'+v+'%"></i></span><b>'+(v?v+'%':'—')+'</b></div>';
 let ck=-1,cv=0;for(const x in tbest)if(x[0]==='c'&&+x.slice(1)>=ck&&tbest[x]){ck=+x.slice(1);cv=tbest[x]}
 $('#pText').innerHTML=chunks.map((c,i)=>bar(T('phrase')+' '+(i+1),tbest[i]||0)).join('')+(ck>0?bar(T('chained')+' 1–'+(ck+1),cv):'');
 const desc=x=>x.type==='txt'?T('lg_txt')+' · '+(x.f?(x.sc==='all'&&x.f>1?T('lg_many')+' 1–'+x.f:T('lg_one')+' '+x.f):T('lg_one'))+' · '+x.pct+' %':x.type==='num'?T('lg_num')+' · '+x.ok+'/'+x.n+' · '+fmt(x.t||0):x.type==='code'?T('lg_code'):x.type==='rules'?T('lg_rules'):x.type;
 const last=Lg.slice(-8).reverse();$('#pLog').innerHTML=last.length?last.map(x=>'<li><span class="small mut" style="white-space:nowrap">'+x.d.slice(8)+'/'+x.d.slice(5,7)+(x.h?' '+x.h:'')+'</span><span>'+esc(desc(x))+(x.lang&&x.lang!==lang?' · '+x.lang.toUpperCase():'')+'</span></li>').join(''):'<li class="small mut">'+T('no_log')+'</li>';
 $('#pTable').innerHTML=L.plan.map((p,i)=>'<tr class="'+(i+1===w?'cur':'')+'"><td>'+(i+1)+'</td><td><b>'+p[0]+'</b></td><td>'+p[1].map(t=>t.replace(/<[^>]+>/g,'')).join('. ')+'.</td><td>'+p[2]+'</td></tr>').join('')}
$('#pReset').onclick=()=>{S.set('start',today());renderPlan()};

/* ---------- PASO 1: REGLAS ---------- */
let rmode='mix',rstreak=0,rlock=false,rtyped='',rinput=S.get('rinput','write');
$('#rHide').onclick=()=>{const h=$('#rCards').classList.toggle('hid');$('#rHide').textContent=h?T('show_tab'):T('hide_tab');$('#rHide').classList.toggle('on',h)};
function rDone(){$('#rDone').innerHTML=S.get(K('rdone'),null)?'<b style="color:var(--ok)">'+T('passed')+'</b>':''}
function rJudge(ok,btn,why){rlock=true;if(btn&&!ok)btn.classList.add('wrong');const R=L.rules;
 if(ok)$('#rFb').textContent=T('good')+(why?' · '+why:'');else if(rq.m==='d2s')$('#rFb').textContent=(why?why+' · ':'')+rq.ans+' = '+R[rq.ans][1];else if(rq.m==='s2d')$('#rFb').textContent='«'+rq.q+'» = '+rq.ans+' · '+R[rq.ans][2];else{const d=dec(rq.q);$('#rFb').textContent=rq.q+' → '+d.map(x=>x[0]).join('·')+' → '+p2(rq.ans)}
 rstreak=ok?rstreak+1:0;if(rstreak>rbest){rbest=rstreak;S.set(K('rbest'),rbest)}if(rstreak===20&&!S.get(K('rdone'),null)){S.set(K('rdone'),today());logIt('rules');rDone()}
 $('#rStreak').textContent=rstreak;$('#rBest').textContent=rbest;$('#rMeter').style.width=Math.min(100,rstreak*5)+'%';const q0=rq;setTimeout(()=>{if(rq===q0)rNew()},ok?900:3000)}
function rWrite(v){if(rlock||!rq)return;const raw=v;v=v.trim().toLowerCase();if(!v)return;$('#rIn').disabled=true;
 if(rq.m==='d2s'){const t=new Set((v.match(new RegExp(L.tok,'g'))||[]).map(x=>x.replace('§','ç')));['a','e','i','o','u','h','w','y'].forEach(x=>t.delete(x));const req=L.req[rq.ans],ok2=req.concat(L.opt[rq.ans]||[]);
  const miss=req.filter(x=>!t.has(x)),extra=[...t].filter(x=>!ok2.includes(x));rJudge(!miss.length&&!extra.length,null,(miss.length?T('missing')+' '+miss.join(', '):'')+(miss.length&&extra.length?' · ':'')+(extra.length?T('not_here')+' '+extra.join(', '):''))}
 else{const d=toDig(raw);rJudge(d!==''&&+d===rq.ans&&d.length<=2)}}
function rNew(){const last=rq&&rq.q;let m,tries=0;do{m=rmode==='mix'?['d2s','s2d','w2n'][rnd(3)]:rmode;
 if(m==='d2s'){const d=rnd(10);rq={m,ans:d,q:String(d)}}else if(m==='s2d'){const s=L.sounds[rnd(L.sounds.length)];rq={m,ans:s[1],q:s[0]}}else{const i=rnd(100);rq={m,ans:i,q:words[i]}}}while(rq.q===last&&++tries<5);
 rtyped='';rlock=false;$('#rQ').textContent=rq.q;$('#rQ').style.fontSize=m==='d2s'?'':'clamp(44px,9vw,84px)';
 $('#rFb').textContent=T('q_'+m);
 if(rinput==='write'){$('#rAns').innerHTML='<form class="wbox" id="rForm" autocomplete="off"><input id="rIn" '+(m==='d2s'?'':'inputmode="numeric" ')+'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="'+esc(T('ph_'+m))+'" aria-label="'+esc(T('your_ans'))+'"><button class="pri">'+T('check')+'</button></form><p class="wnote">'+T('pencil')+'</p>';
  $('#rForm').onsubmit=e=>{e.preventDefault();rWrite($('#rIn').value)};if(fine&&!$('#v-reglas').hidden)$('#rIn').focus()}
 else if(m==='d2s'){const ord=L.rules.map(r=>r[0]).sort(()=>Math.random()-.5);$('#rAns').innerHTML='<div class="opts">'+ord.map(d=>'<button data-a="'+d+'">'+L.rules[d][1]+'</button>').join('')+'</div>'}
 else $('#rAns').innerHTML='<div class="pad">'+[1,2,3,4,5,6,7,8,9,0].map(d=>'<button data-a="'+d+'">'+d+'</button>').join('')+'</div>'}
function rAnswer(a,btn){if(rlock||!rq)return;let ok;
 if(rq.m==='w2n'){rtyped+=a;if(rtyped.length<2){$('#rFb').textContent=T('your_try')+' '+rtyped+'_';if(btn)btn.classList.add('good');return}ok=+rtyped===rq.ans}else ok=+a===rq.ans;
 $$('#rAns button').forEach(b=>{if(rq.m!=='w2n'&&+b.dataset.a===rq.ans)b.classList.add('good')});rJudge(ok,btn)}
$('#rAns').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)rAnswer(b.dataset.a,b)});
addEventListener('keydown',e=>{if($('#v-reglas').hidden||!rq||rq.m==='d2s'||rinput==='write'||!/^[0-9]$/.test(e.key)||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;rAnswer(e.key,$('#rAns [data-a="'+e.key+'"]'))});
$$('[data-rm]').forEach(b=>b.onclick=()=>{rmode=b.dataset.rm;$$('[data-rm]').forEach(x=>x.classList.toggle('on',x===b));rNew()});
$$('[data-ri]').forEach(b=>{b.classList.toggle('on',b.dataset.ri===rinput);b.onclick=()=>{rinput=b.dataset.ri;S.set('rinput',rinput);$$('[data-ri]').forEach(x=>x.classList.toggle('on',x===b));rNew()}});

/* ---------- CÓDIGO ---------- */
let cur=-1,shown=0,cmode='n2w',graded=0,lastTyped='';
function pick(){const w=box.map((b,i)=>i===cur?0:1/((1+b)**2));let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<100;i++){r-=w[i];if(r<=0)return i}return 0}
$('#cForm').onsubmit=e=>{e.preventDefault();const v=$('#cIn').value;if(!v.trim()||$('#cIn').disabled)return;times.push((performance.now()-shown)/1000);if(times.length>40)times.shift();S.set(K('times'),times);
 let ok,msg;
 if(cmode==='n2w'){const d=dec(v),c=d.map(x=>x[1]).join('');ok=/\p{L}/u.test(v)&&c===p2(cur);
  msg=ok?(plain(v)===plain(words[cur])?'✓ '+words[cur]:'✓ «'+v.trim()+'» '+T('also_ok')):'✗ «'+v.trim()+'» = '+(d.length?d.map(x=>x[0]).join('·')+' = '+(c||'—'):T('no_cons'));lastTyped=ok?v.trim().toLowerCase():''}
 else{const d=toDig(v);ok=d!==''&&d.length<=2&&+d===cur;msg=(ok?'✓ ':'✗ '+T('was')+' ')+p2(cur);lastTyped=''}
 renderLast(cur);$('#cIn').disabled=true;$('#cA').textContent=msg;$('#cA').classList.add('show');$('#cRev').hidden=true;$('#cGrade').hidden=true;const c0=cur;setTimeout(()=>{if(cur===c0)grade(ok)},ok?800:2500)};
function card(){cur=pick();shown=performance.now();$('#cQ').textContent=cmode==='n2w'?p2(cur):words[cur];$('#cIn').value='';$('#cIn').disabled=false;$('#cIn').inputMode=cmode==='n2w'?'text':'numeric';$('#cIn').placeholder=cmode==='n2w'?T('ph_word'):T('ph_num');if(fine&&!$('#v-codigo').hidden)$('#cIn').focus();$('#cA').classList.remove('show');$('#cA').textContent='.';$('#cRev').hidden=false;$('#cGrade').hidden=true}
function bars(){const c=[0,0,0,0,0,0];box.forEach(b=>c[b]++);$('#cBars').innerHTML=c.map((n,i)=>'<div class="b"><span>'+(i?T('box')+' '+i:T('box0'))+'</span><span><i style="width:'+n+'%"></i></span><b>'+n+'</b></div>').join('');
 const t=times.slice(-20);$('#cAvg').textContent=t.length?T('avg')+' '+(t.reduce((a,b)=>a+b,0)/t.length).toFixed(1)+' s.':''}
function chips(i,extra){const seen=new Set(),A=[words[i]].concat(extra?[extra]:[],ALT[i]||[]).filter(w=>{const k=plain(w);if(seen.has(k))return false;seen.add(k);return true});
 return '<div class="alts">'+A.map(w=>'<button class="'+(w===words[i]?'me':'')+'" data-si="'+i+'" data-w="'+esc(w)+'">'+esc(w)+'</button>').join('')+'</div>'}
const keys=i=>L.rules[Math.floor(i/10)][1]+'  +  '+L.rules[i%10][1];
function renderLast(i){const el=$('#cLast');el.hidden=false;el.dataset.i=i;el.innerHTML='<div class="small"><b style="font:700 22px Space Grotesk,sans-serif">'+p2(i)+'</b> = '+esc(keys(i))+' · '+T('fixed')+' <b>'+esc(words[i])+'</b></div><div class="small mut">'+(ALT.length?T('valid_w'):T('own_w'))+'</div>'+chips(i,lastTyped)}
function altGrid(){$('#cAlt').innerHTML=Array.from({length:100},(_,i)=>'<div><b>'+p2(i)+'</b> <span class="small mut">'+esc(keys(i))+'</span>'+chips(i)+'</div>').join('')}
$('#cAltBox').addEventListener('toggle',()=>{if($('#cAltBox').open)altGrid()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-si]');if(!b)return;const i=+b.dataset.si;words[i]=b.dataset.w;S.set(K('words'),words);
 if(!$('#cLast').hidden&&+$('#cLast').dataset.i===i)renderLast(i);if($('#cAltBox').open)altGrid();editGrid()});
$('#cRev').onclick=()=>{lastTyped='';renderLast(cur);times.push((performance.now()-shown)/1000);if(times.length>40)times.shift();S.set(K('times'),times);$('#cA').textContent=cmode==='n2w'?words[cur]:p2(cur);$('#cA').classList.add('show');$('#cRev').hidden=true;$('#cGrade').hidden=false;$('#cYes').focus()};
function grade(ok){box[cur]=ok?Math.min(5,box[cur]+1):0;S.set(K('box'),box);if(++graded%20===0)logIt('code');bars();card()}
$('#cYes').onclick=()=>grade(true);$('#cNo').onclick=()=>grade(false);
$$('[data-cm]').forEach(b=>b.onclick=()=>{cmode=b.dataset.cm;$$('[data-cm]').forEach(x=>x.classList.toggle('on',x===b));card()});
function editGrid(){$('#cEdit').innerHTML=words.map((w,i)=>'<label>'+p2(i)+'<input data-i="'+i+'" value="'+esc(w)+'"></label>').join('')}
$('#cEdit').addEventListener('input',e=>{const i=e.target.dataset.i;if(i==null)return;words[i]=e.target.value.trim()||W0[i];S.set(K('words'),words)});
$('#cRestore').onclick=()=>{words=W0.slice();S.set(K('words'),words);editGrid();card()};

/* ---------- NÚMEROS ---------- */
const LEV=[10,20,30,40,50,60,70,80,90,100];let nLev=S.get('nlev',10),digits='',t0=0,tMem=0,tid=0,nNotes='';
function gen(n){const a=new Uint32Array(n);crypto.getRandomValues(a);return [...a].map(v=>v%10).join('')}
function levels(){const best=S.get('best',{});$('#nLev').innerHTML=LEV.map(n=>{const b=best[n];return '<button class="chip'+(n===nLev?' on':'')+'" data-n="'+n+'">'+n+(b?'<small>'+(b.ok===n?'✓ '+fmt(b.t):b.ok+'/'+n)+'</small>':'')+'</button>'}).join('')}
$('#nLev').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;nLev=+b.dataset.n;S.set('nlev',nLev);levels();reset()});
function reset(){clearInterval(tid);$('#nTime').textContent='0:00';$('#nGrid').innerHTML='';$('#nRec').hidden=true;$('#nRes').innerHTML='';$('#nGo').hidden=false;$('#nDone').hidden=true;$('#nNotesBox').hidden=true}
const wrOn=()=>$('#nWrite').checked;
const nLabel=()=>{$('#nDone').textContent=wrOn()?T('check'):T('done_n');$('#nNotesBox').hidden=!wrOn()||$('#nDone').hidden};
const placeName=g=>loci[g]||T('place')+' '+(g+1);
function grid(){const sw=$('#nShowW').checked,sl=$('#nShowL').checked;let h='';for(let g=0;g*4<digits.length;g++){const d=digits.slice(g*4,g*4+4),ps=d.match(/../g)||[];
 h+='<div class="ng"><div class="d">'+d+'</div>'+(sw?'<div class="w">'+ps.map(p=>esc(words[+p])).join(' · ')+'</div>':'')+(sl?'<div class="l">'+esc(placeName(g))+'</div>':'')+'</div>'}$('#nGrid').innerHTML=h}
$('#nGo').onclick=()=>{reset();digits=gen(nLev);nNotes='';$('#nNotes').value='';t0=performance.now();grid();$('#nGo').hidden=true;$('#nDone').hidden=false;nLabel();tid=setInterval(()=>$('#nTime').textContent=fmt((performance.now()-t0)/1000),250)};
$('#nShowW').onchange=$('#nShowL').onchange=$('#nWrite').onchange=()=>{if(!$('#nDone').hidden){grid();nLabel()}};
$('#nDone').onclick=()=>{nNotes=$('#nNotes').value;$('#nNotes').value='';$('#nNotesBox').hidden=true;tMem=(performance.now()-t0)/1000;clearInterval(tid);$('#nTime').textContent=fmt(tMem);$('#nGrid').innerHTML='';$('#nDone').hidden=true;$('#nRec').hidden=false;$('#nIn').value='';$('#nRead').textContent='';$('#nCount').textContent='0/'+nLev;$('#nIn').focus()};
$('#nIn').oninput=()=>{const t=toDig($('#nIn').value);$('#nCount').textContent=t.length+'/'+nLev;$('#nRead').textContent=t?T('reads')+' '+t.match(/.{1,4}/g).join(' '):''};
function align(a,b){const n=a.length,m=b.length,D=[];for(let i=0;i<=n;i++){D.push(new Array(m+1).fill(0));D[i][0]=i}for(let j=0;j<=m;j++)D[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j-1]+(a[i-1]===b[j-1]?0:1),D[i-1][j]+1,D[i][j-1]+1);
 const o=[];let i=n,j=m;while(i>0||j>0){if(i>0&&j>0&&D[i][j]===D[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){o.push({t:a[i-1]===b[j-1]?'m':'s',a:a[i-1],b:b[j-1]});i--;j--}else if(i>0&&D[i][j]===D[i-1][j]+1){o.push({t:'d',a:a[i-1]});i--}else{o.push({t:'i',b:b[j-1]});j--}}return o.reverse()}
$('#nCheck').onclick=()=>{const t=toDig($('#nIn').value),ops=align(digits,t),ng=Math.ceil(digits.length/4),G=Array.from({length:ng},()=>[]);let k=0,ok=0,miss=0,extra=0;
 ops.forEach(o=>{if(o.t==='i'){extra++;G[Math.min(Math.floor(k/4),ng-1)].push('<span class="c ins"><b>+</b><i>'+o.b+'</i></span>');return}const g=Math.floor(k/4);k++;
  if(o.t==='m'){ok++;G[g].push('<span class="c o"><b>'+o.a+'</b><i>'+o.a+'</i></span>')}else if(o.t==='s')G[g].push('<span class="c x"><b>'+o.a+'</b><i>'+o.b+'</i></span>');else{miss++;G[g].push('<span class="c x"><b>'+o.a+'</b><i>—</i></span>')}});
 const h='<div class="cmp">'+G.map((c,g)=>'<div class="cg"><div class="cl">'+esc(placeName(g))+'</div><div class="cr">'+c.join('')+'</div></div>').join('')+'</div>',shift=miss||extra?'<p class="small">'+T('shift',{m:miss,e:extra})+'</p>':'';
 const best=S.get('best',{}),b=best[nLev];let rec=false;if(!b||ok>b.ok||(ok===b.ok&&tMem<b.t)){best[nLev]={ok,t:Math.round(tMem)};S.set('best',best);rec=true}
 logIt('num',{n:nLev,ok,t:Math.round(tMem)});$('#nRec').hidden=true;
 const nxt=ok===nLev&&nLev<100;$('#nRes').innerHTML='<h3>'+T('res',{ok,n:nLev,t:fmt(tMem)})+(rec?' · '+T('record'):'')+'</h3><p class="small mut">'+T('legend')+'</p>'+shift+h+(nNotes.trim()?'<details style="margin-top:12px"><summary><b>'+T('see_notes')+'</b></summary><div style="white-space:pre-wrap;margin-top:8px">'+esc(nNotes)+'</div></details>':'')+'<div class="row" style="margin-top:14px"><button class="pri" id="nAgain">'+T('again')+'</button>'+(nxt?'<button id="nUp">'+T('up',{n:nLev+10})+'</button>':'')+'</div>';
 $('#nAgain').onclick=()=>$('#nGo').click();if(nxt)$('#nUp').onclick=()=>{nLev+=10;S.set('nlev',nLev);levels();$('#nGo').click()};levels()};

/* ---------- PALACIO ---------- */
let lmode='num',lq=0;
const lc=()=>$('#lCount').textContent='('+T('l_count',{n:loci.length})+(loci.length<25?', '+T('l_missing',{n:25-loci.length}):'')+')';
$('#lIn').oninput=()=>{loci=$('#lIn').value.split('\n').map(s=>s.trim()).filter(Boolean);S.set(K('loci'),loci);lc()};
function lcard(){if(loci.length<2){$('#lQ').textContent=T('add_places');return}lq=rnd(lmode==='next'?loci.length-1:loci.length);$('#lQ').textContent=lmode==='num'?T('place_n',{n:lq+1}):T('after',{x:loci[lq]});$('#lA').classList.remove('show');$('#lA').textContent='.'}
$('#lRev').onclick=()=>{$('#lA').textContent=lmode==='num'?loci[lq]:loci[lq+1];$('#lA').classList.add('show')};$('#lNext').onclick=lcard;
$$('[data-lm]').forEach(b=>b.onclick=()=>{lmode=b.dataset.lm;$$('[data-lm]').forEach(x=>x.classList.toggle('on',x===b));lcard()});

/* ---------- TEXTO ---------- */
function split(t){return(t.replace(/\s+/g,' ').trim().match(/[^.!?;:…]+[.!?;:…]+(?:\s?[»"”)])?\s*|[^.!?;:…]+$/g)||[]).map(s=>s.trim()).filter(Boolean)}
let ci=0,tmode='leer',tgap=50,tscope='one';
const norm=w=>w.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const target=()=>tscope==='one'?chunks[ci]||'':chunks.slice(0,ci+1).join(' ');
function initial(w){const m=w.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}]?)[\p{L}\p{N}]*(.*)$/u);return m?m[1]+m[2]+m[3].replace(/[\p{L}\p{N}]/gu,''):w}
function renderChips(){$('#tChunks').innerHTML=chunks.map((c,i)=>'<button class="'+(i===ci?'on ':'')+(tm.has(i)?'m':'')+'" data-c="'+i+'">'+(i+1)+(tbest[i]?'<small>'+tbest[i]+'%</small>':'')+'</button>').join('')}
function renderText(){renderChips();
 const ws=target().split(' ');$('#tGapRow').hidden=tmode!=='gap';$('#tRec').hidden=tmode!=='rec';$('#tView').hidden=tmode==='rec';
 if(tmode==='leer')$('#tView').textContent=target();
 else if(tmode==='ini')$('#tView').textContent=ws.map(initial).join(' ');
 else if(tmode==='gap')$('#tView').innerHTML=ws.map(w=>(tgap===100||Math.random()*100<tgap)?'<button class="gap" style="width:'+Math.max(3,w.length)+'ch">'+esc(w)+'</button>':esc(w)).join(' ');
 else{$('#tRes').innerHTML='';$('#tIn').value=''}}
$('#tView').addEventListener('click',e=>{if(e.target.classList.contains('gap'))e.target.classList.toggle('show')});
$('#tChunks').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;ci=+b.dataset.c;renderText()});
$$('[data-tm]').forEach(b=>b.onclick=()=>{tmode=b.dataset.tm;$$('[data-tm]').forEach(x=>x.classList.toggle('on',x===b));renderText()});
$$('[data-ts]').forEach(b=>b.onclick=()=>{tscope=b.dataset.ts;$$('[data-ts]').forEach(x=>x.classList.toggle('on',x===b));renderText()});
$$('[data-g]').forEach(b=>b.onclick=()=>{tgap=+b.dataset.g;$$('[data-g]').forEach(x=>x.classList.toggle('on',x===b));renderText()});
$('#tNew').onclick=renderText;
$('#tCheck').onclick=()=>{const A=target().split(' '),a=A.map(norm),b=$('#tIn').value.trim().split(/\s+/).filter(Boolean).map(norm),n=a.length,m=b.length,W=m+1,D=new Uint16Array((n+1)*W);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i*W+j]=a[i]===b[j]?D[(i+1)*W+j+1]+1:Math.max(D[(i+1)*W+j],D[i*W+j+1]);
 const hit=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){hit[i]=true;i++;j++}else if(D[(i+1)*W+j]>=D[i*W+j+1])i++;else j++}
 const ok=hit.filter(Boolean).length,pct=Math.round(100*ok/Math.max(n,m,1));
 $('#tRes').innerHTML='<h3>'+T('literal',{p:pct})+(m>n?' · '+T('extra_w',{n:m-n}):'')+'</h3>'+A.map((w,k)=>'<span class="dw '+(hit[k]?'o':'x')+'">'+esc(w)+'</span>').join(' ');
 if(pct===100){const s=tscope==='one'?[ci]:chunks.map((_,k)=>k).slice(0,ci+1);s.forEach(k=>tm.add(k));S.set(K('tmast'),[...tm])}
 const key=(tscope==='all'&&ci>0?'c':'')+ci;if(pct>(tbest[key]||0)){tbest[key]=pct;S.set(K('tbest'),tbest)}
 logIt('txt',{pct,f:ci+1,sc:tscope});renderChips()};
$('#tSave').onclick=()=>{text=$('#tSrc').value.trim()||L.text;S.set(K('text'),text);chunks=split(text);ci=0;tm=new Set();S.set(K('tmast'),[]);tbest={};S.set(K('tbest'),{});renderText()};
$('#tDef').onclick=()=>{$('#tSrc').value=L.text;$('#tSave').click()};

/* ---------- ARRANQUE ---------- */
const VIEWS=['plan','reglas','codigo','numeros','palacio','texto','guia'];
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='plan';$$('.view').forEach(e=>e.hidden=e.id!=='v-'+v);$$('.tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));if(v==='plan')renderPlan();if(v==='palacio')lcard()}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
loadLang(pickLang());
}

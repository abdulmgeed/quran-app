/* وضع التلفزيون — «رحلتي مع القرآن»
   يُحمَّل فقط عند تفعيل الوضع (?tv=1 أو ShashtiTV). لا يغيّر شيئاً في الجوال أو الكمبيوتر. */
(function(){
'use strict';
if(!document.documentElement.classList.contains('tv'))return;
const D=document,H=D.documentElement,R=window.RQ||{};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOC='a[href],button,select,input[type=checkbox],input[type=radio],summary,[tabindex="0"]';
const NEXT_IDS=['kqNext','next','kNext','knext','dNext','hDone'];

/* ---------- أدوات ---------- */
function vis(el){
  if(!el||!el.isConnected||el.disabled||el.closest('[hidden],[inert]'))return false;
  const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;
  const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05;
}
function dialog(){
  const fb=D.getElementById('fbModal');if(fb&&!fb.hidden)return fb;
  const sh=D.getElementById('shModal');if(sh&&!sh.hidden&&sh.firstChild)return sh;
  return null;
}
function list(scope){return[...(scope||dialog()||D).querySelectorAll(FOC)].filter(e=>e.tabIndex>=0&&vis(e))}
const typing=el=>el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range)$/.test(el.type)));

const ov=d=>d>=0?d:-d*2; /* التداخل يُحسب مسافة مضاعفة */
/* اختيار أقرب عنصر في الاتجاه — يعتمد على المواضع الفعلية فيعمل مع RTL تلقائياً */
function pick(from,dir,cands){
  /* الآيات والكلمات داخل النص: يسار = التالية ويمين = السابقة (اتجاه القراءة العربي) */
  if((dir==='left'||dir==='right')&&from.matches('.av,.kw')){
    const sib=cands.filter(c=>c.matches(from.matches('.av')?'.av':'.kw'));const i=sib.indexOf(from);
    const rtl=getComputedStyle(from).direction==='rtl';const n=sib[i+((dir==='left')===rtl?1:-1)];
    if(n)return n;
  }
  const r=from.getBoundingClientRect();let best=null,bs=Infinity;
  const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
  for(const c of cands){
    if(c===from||from.contains(c)||c.contains(from))continue;
    const q=c.getBoundingClientRect();const qx=(q.left+q.right)/2,qy=(q.top+q.bottom)/2;
    let p,o;
    const inside=q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;
    if(inside){ /* زر صغير فوق بطاقة (مثل ↗ المشاركة) */
      const ok=dir==='left'?qx<cx:dir==='right'?qx>cx:false;
      if(!ok)continue;const s=Math.abs(qy-cy)*0.01;if(s<bs){bs=s;best=c}continue;
    }
    if(dir==='down'){if(qy<=cy+2||q.bottom<=r.bottom-2)continue;p=ov(q.top-r.bottom);o=Math.max(0,q.left-r.right,r.left-q.right)}
    else if(dir==='up'){if(qy>=cy-2||q.top>=r.top+2)continue;p=ov(r.top-q.bottom);o=Math.max(0,q.left-r.right,r.left-q.right)}
    else if(dir==='right'){if(qx<=cx+2||q.right<=r.right-2)continue;p=ov(q.left-r.right);o=Math.max(0,q.top-r.bottom,r.top-q.bottom)}
    else{if(qx>=cx-2||q.left>=r.left+2)continue;p=ov(r.left-q.right);o=Math.max(0,q.top-r.bottom,r.top-q.bottom)}
    const tie=(dir==='up'||dir==='down')?Math.abs(qx-cx):Math.abs(qy-cy);
    const s=p+o*3+tie*0.05;if(s<bs){bs=s;best=c}
  }
  return best;
}
function go(el){
  if(!el)return false;
  try{el.focus({preventScroll:true})}catch(e){el.focus()}
  if(D.activeElement!==el){el.setAttribute('tabindex','0');el.focus({preventScroll:true})}
  reveal(el);
  return true;
}
/* ارتفاع الشريط العلوي الثابت (أزرار الأقسام) حتى لا يغطي العنصر المركّز */
function stickyH(){
  let h=0;D.querySelectorAll('.qnav').forEach(n=>{if(vis(n)&&getComputedStyle(n).position==='sticky'){const r=n.getBoundingClientRect();h=Math.max(h,r.height)}});
  H.style.setProperty('--tvh',h+'px');return h;
}
function reveal(el){
  if(dialog()&&dialog().contains(el)){el.scrollIntoView({block:'nearest'});return}
  const r=el.getBoundingClientRect(),top=stickyH()+24;
  const pl=D.getElementById('player'),bot=(pl&&!pl.hidden?pl.getBoundingClientRect().height+24:24);
  const room=innerHeight-top-bot;
  const want=r.height>=room?top:top+(room-r.height)/2;
  const dy=r.top-want;
  if(Math.abs(dy)>2)scrollBy({top:dy,behavior:RM?'auto':'smooth'});
}
function primary(){
  const dlg=dialog();
  if(dlg){const l=list(dlg);return l.find(e=>e.id!=='shX'&&e.matches('.go,button'))||l[0]}
  const v=D.getElementById('view')||D.body;
  const h=(location.hash||'#home').slice(1);
  if(h==='home'||h===''){const t=[...v.querySelectorAll('.tgrid .tl')].find(vis);if(t)return t}
  const tries=['.opt:not([disabled])','#kqNext','#next:not([hidden])','.lis','.go','.tl,.hcat','a[href],button,select,[tabindex="0"]'];
  for(const s of tries){const el=[...v.querySelectorAll(s)].find(vis);if(el)return el}
  return list(D)[0];
}
function lost(){const a=D.activeElement;return!a||a===D.body||a===H||!vis(a)||(dialog()&&!dialog().contains(a))}

/* ---------- العناصر القابلة للنقر بدون زر ---------- */
function tabify(root){
  (root||D).querySelectorAll('.av,.kw,[data-av],[data-kw]').forEach(e=>{if(!e.hasAttribute('tabindex'))e.setAttribute('tabindex','0')});
}

/* ---------- النوافذ: سجل التاريخ + حبس التركيز + إعادة التركيز ---------- */
let dlgOpen=null,opener=null;
function syncDialog(){
  const d=dialog();
  if(d&&!dlgOpen){
    dlgOpen=d;opener=lastFocus;
    history.pushState({tvdlg:1},'',location.href);
    setTimeout(()=>go(primary()),60);
  }else if(!d&&dlgOpen){
    dlgOpen=null;
    if(history.state&&history.state.tvdlg){skipPop=true;history.back()}
    const o=opener;opener=null;
    setTimeout(()=>{if(o&&vis(o))go(o);else if(lost())go(primary())},60);
  }
}
let skipPop=false;
addEventListener('popstate',()=>{
  if(skipPop){skipPop=false;return}
  if(dialog())closeDialog(true);
});
function closeDialog(){
  const d=dialog();if(!d)return false;
  if(d.id==='fbModal'&&R.fbClose)R.fbClose();
  else{const x=d.querySelector('#shX,[aria-label="إغلاق"]');if(x)x.click();else if(R.shClose)R.shClose()}
  syncDialog();return true;
}

/* ---------- الرجوع ---------- */
function back(){
  if(closeDialog())return;
  const h=(location.hash||'#home').slice(1);
  if(h&&h!=='home'){
    if(history.length>1&&sessionStorage.getItem('rq_tvnav'))history.back();
    else location.hash='#home';
  }
}

/* ---------- لوحة المفاتيح والريموت ---------- */
const DIRS={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Up:'up',Down:'down',Left:'left',Right:'right'};
let lastFocus=null;
D.addEventListener('focusin',e=>{if(!dialog()||!dialog().contains(e.target))lastFocus=e.target;else if(!opener)opener=lastFocus});

D.addEventListener('keydown',e=>{
  const k=e.key,a=D.activeElement;
  if(DIRS[k]||k==='Enter')want=false;
  const dir=DIRS[k];
  if(dir){
    e.preventDefault();
    const scope=dialog();
    if(lost()){go(primary());return}
    const n=pick(a,dir,list(scope));
    if(n)go(n);
    else if(!scope&&(dir==='up'||dir==='down')){
      /* لا عنصر في هذا الاتجاه: مرّر النص الطويل (تفسير/حديث) للقراءة */
      scrollBy({top:(dir==='down'?1:-1)*innerHeight*0.4,behavior:RM?'auto':'smooth'});
    }
    return;
  }
  if(k==='Enter'||k==='OK'||k==='Select'||e.keyCode===13){
    if(lost()){e.preventDefault();go(primary());return}
    if(a.tagName==='SELECT'){e.preventDefault();try{a.showPicker()}catch(_){a.click()}return}
    if(a.matches('button,a[href],summary')&&!e.repeat)return; /* السلوك الأصلي يضغط العنصر */
    if(!typing(a)){e.preventDefault();a.click()}
    return;
  }
  if(/^[1-4]$/.test(k)&&!typing(a)&&!e.ctrlKey&&!e.altKey){
    const opts=[...(dialog()||D.getElementById('view')||D).querySelectorAll('.opt')].filter(vis);
    const o=opts[+k-1];if(o&&!o.disabled){e.preventDefault();go(o);o.click()}
    return;
  }
  if(k==='MediaPlayPause'||k==='MediaPlay'||k==='MediaPause'){
    e.preventDefault();media(k);return;
  }
  if(k==='MediaTrackNext'||k==='MediaTrackPrevious'||k==='MediaFastForward'||k==='MediaRewind'){
    e.preventDefault();track(k==='MediaTrackNext'||k==='MediaFastForward'?1:-1);return;
  }
  if(k==='MediaStop'){e.preventDefault();if(R.stopP)R.stopP();return}
  if(k==='Escape'||k==='GoBack'||k==='BrowserBack'||e.keyCode===10009||e.keyCode===461||(k==='Backspace'&&!typing(a))){
    e.preventDefault();back();return;
  }
},true);

/* ---------- الصوت ---------- */
function media(k){
  const au=R.au?R.au():null,pl=D.getElementById('player');
  if(au&&au.src&&pl&&!pl.hidden){
    if(k==='MediaPause'){au.pause();return}
    if(k==='MediaPlay'){if(au.paused)D.getElementById('pPlay').click();return}
    D.getElementById('pPlay').click();return;
  }
  if(k==='MediaPause')return;
  /* لا تشغيل تلقائي: يبدأ فقط بضغطة المستخدم على زر الوسائط */
  const l=[...D.querySelectorAll('#view .lis')].find(vis);if(l){go(l);l.click()}
}
function track(d){
  const PL=R.PL;if(!PL||!PL.list||!PL.list.length||!R.playCur)return;
  const i=PL.i+d;if(i<0||i>=PL.list.length)return;PL.i=i;PL.r=0;R.playCur();
}

/* ---------- الاختبارات: بعد الإجابة ركّز على «التالي» ---------- */
D.addEventListener('click',e=>{
  const o=e.target.closest&&e.target.closest('.opt');
  if(!o)return;
  setTimeout(()=>{
    for(const id of NEXT_IDS){const b=D.getElementById(id);if(b&&vis(b)){go(b);return}}
    if(lost())go(primary());
  },160);
});

/* ---------- عند فتح صفحة ---------- */
let want=true,wantT=Date.now(),wantMax=8000,moT=0; /* عند البداية: انتظر حتى تُرسم الصفحة ثم ركّز على أول بطاقة */
addEventListener('hashchange',()=>{sessionStorage.setItem('rq_tvnav','1');want=true;wantT=Date.now();wantMax=1500;setTimeout(settle,90)});
function settle(){
  tabify();syncDialog();
  if(want&&Date.now()-wantT<wantMax){
    const v=D.getElementById('view'),p=primary();
    if(p&&!dialog()&&v&&v.contains(p)){go(p);if(D.activeElement===p)want=false}
    else if(lost()&&p)go(p);
    return;
  }
  want=false;
  if(lost())go(primary());
}
new MutationObserver(()=>{clearTimeout(moT);moT=setTimeout(settle,70)}).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
D.body.setAttribute('data-tv','1');
setTimeout(settle,300);
/* التركيز لا يضيع إذا نُقر خارج العناصر */
D.addEventListener('mousedown',()=>{},true);

/* ---------- صفحة فحص وضع التلفزيون (#tvtest) ---------- */
function reach(){
  const l=list(null);if(!l.length)return{total:0,ok:0,miss:[]};
  const start=primary()||l[0];const seen=new Set([start]),q=[start];
  while(q.length){const c=q.shift();for(const d of['up','down','left','right']){const n=pick(c,d,l);if(n&&!seen.has(n)){seen.add(n);q.push(n)}}}
  const miss=l.filter(e=>!seen.has(e)).map(e=>(e.id?'#'+e.id:'')+' «'+(e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,24)+'»');
  return{total:l.length,ok:seen.size,miss};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function runAll(){
  const keys=Object.keys(R.VIEWS).filter(k=>k!=='tvtest').concat(['surah-1','surah-67']);
  const out=[];
  for(const k of keys){
    location.hash='#'+k;await wait(900);
    scrollTo(0,0);await wait(60);
    const r=reach();r.k=k;r.title=(D.getElementById('bsec')||{}).textContent||k;out.push(r);
  }
  sessionStorage.setItem('rq_tvtest',JSON.stringify(out));
  location.hash='#tvtest';
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
if(R.VIEWS){
  R.VIEWS.tvtest=function(){
    const v=D.getElementById('view');let res=null;try{res=JSON.parse(sessionStorage.getItem('rq_tvtest')||'null')}catch(e){}
    const bad=res?res.filter(r=>r.miss.length).length:0;
    v.innerHTML=`<section class="card"><h2>فحص وضع التلفزيون</h2>
      <p class="lead">يمرّ الفحص على كل الشاشات ويحسب هل يمكن الوصول لكل زر بالأسهم فقط انطلاقاً من أول عنصر.</p>
      <div class="tvkeys"><span><kbd>← ↑ → ↓</kbd> تنقّل</span><span><kbd>OK / Enter</kbd> اختيار</span><span><kbd>رجوع / Esc</kbd> رجوع وإغلاق النوافذ</span><span><kbd>1–4</kbd> خيارات الاختبار</span><span><kbd>▶❚❚ ⏭ ⏮</kbd> التلاوة</span></div>
      <div class="row" style="display:flex;gap:12px;flex-wrap:wrap"><button class="go" id="tvRun">▶ فحص كل الشاشات</button><a class="chip" href="#home">الرئيسية</a></div>
      ${res?`<p style="margin-top:14px"><b class="${bad?'bad':'good'}">${bad?'شاشات فيها عناصر غير قابلة للوصول: '+bad:'كل الشاشات قابلة للتنقل بالأسهم ✓'}</b></p>
      <table class="tvt" data-noi18n><thead><tr><th>الشاشة</th><th>العناصر</th><th>يمكن الوصول</th><th>ملاحظات</th></tr></thead><tbody>
      ${res.map(r=>`<tr><td>${esc(r.title)} <small>#${esc(r.k)}</small></td><td>${r.total}</td><td class="${r.miss.length?'bad':'good'}">${r.ok}</td><td>${r.miss.length?esc(r.miss.slice(0,4).join('، ')):'✓'}</td></tr>`).join('')}
      </tbody></table>`:''}</section>`;
    D.getElementById('tvRun').onclick=runAll;
  };
  if((location.hash||'').slice(1)==='tvtest'&&R.ready())R.route();
}
})();

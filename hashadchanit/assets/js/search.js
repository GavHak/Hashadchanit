/* חיפוש שידוך / מועדפים / מוסתרים. מצב לפי body[data-mode]: search | favorites | hidden */
(function(){
const D=window.HSDATA, P=window.HSP;
const MODE=document.body.dataset.mode||'search';
const main=document.getElementById('main');
const esc=s=>HS.esc(s);
const pick=(a,n)=>a[n%a.length];
/* העשרת נתונים (דמה, דטרמיניסטי) */
const pool=D.cands.filter(c=>c.gender!==D.me.gender).map(c=>{
  const n=+c.id.slice(1);
  return Object.assign({},c,{
    origin:pick(['אשכנזי','ספרדי','תימני','מעורב'],n),
    torah:pick(['לימוד מלא','חצי יום','קביעות עיתים'],n>>1),
    institution:c.study[0],
    give:pick(['עד 100,000 ₪','100-200 אלף ₪','200 אלף ומעלה'],n),
    ask:pick(['עד 100,000 ₪','100-200 אלף ₪','גמיש'],n>>1),
    parents:pick(['נשואים','גרושים','אחד ההורים נפטר'],(n>>1)+(n>>3)),
    famStyle:pick(['ליטאי','חסידי','ספרדי תורני','מעורב'],n>>1),
    cover:pick(['פאה','מטפחת','שילוב'],n),
    setting:pick(['פתוח להצעות מכולם','רק הצעות מלאות','רק דרך שדכן'],n>>1)
  });
});
const GROUPS=[
 {id:'personal',title:'אישי',open:true,fields:[
  {k:'status',label:'מצב אישי',t:'sel',opts:['רווק','גרוש'],get:c=>c.status},
  {k:'age',label:'טווח גילאים',t:'rng',min:18,max:40,get:c=>c.age},
  {k:'sector',label:'מגזר',t:'multi',opts:D.sectors,get:c=>c.sector},
  {k:'origin',label:'מוצא',t:'multi',opts:['אשכנזי','ספרדי','תימני','מעורב'],get:c=>c.origin},
  {k:'lang',label:'שפות',t:'multi',opts:['עברית','אנגלית','אידיש'],get:c=>c.languages},
  {k:'openness',label:'פתיחות',t:'multi',opts:['פתוח','מתון','סגור'],get:c=>c.openness},
  {k:'height',label:'גובה (ס"מ)',t:'rng',min:150,max:200,get:c=>c.height},
  {k:'photo',label:'תמונה',t:'bool',yes:'עם תמונה בלבד',no:'ללא תמונה',get:c=>c.photo},
  {k:'smoke',label:'עישון',t:'bool',yes:'מעשן',no:'לא מעשן',get:c=>c.smoke},
  {k:'kohen',label:'כהן',t:'bool',yes:'כהן',no:'לא כהן',get:c=>c.kohen}]},
 {id:'work',title:'לימוד ועבודה',fields:[
  {k:'torah',label:'לימוד תורה',t:'multi',opts:['לימוד מלא','חצי יום','קביעות עיתים'],get:c=>c.torah},
  {k:'institution',label:'מוסד לימודים',t:'multi',opts:[...new Set(pool.map(c=>c.institution))],get:c=>c.institution},
  {k:'job',label:'עיסוק',t:'multi',opts:[...new Set(pool.map(c=>c.job))],get:c=>c.job},
  {k:'city',label:'עיר',t:'multi',opts:D.cities,get:c=>c.city}]},
 {id:'money',title:'כספים',fields:[
  {k:'give',label:'כמה נותנים',t:'multi',opts:['עד 100,000 ₪','100-200 אלף ₪','200 אלף ומעלה'],get:c=>c.give},
  {k:'ask',label:'כמה מבקשים',t:'multi',opts:['עד 100,000 ₪','100-200 אלף ₪','גמיש'],get:c=>c.ask}]},
 {id:'family',title:'משפחה ואורח חיים',fields:[
  {k:'parents',label:'מצב משפחתי של ההורים',t:'multi',opts:['נשואים','גרושים','אחד ההורים נפטר'],get:c=>c.parents},
  {k:'famStyle',label:'סגנון משפחה',t:'multi',opts:['ליטאי','חסידי','ספרדי תורני','מעורב'],get:c=>c.famStyle},
  {k:'cover',label:'כיסוי ראש מועדף',t:'multi',opts:['פאה','מטפחת','שילוב'],get:c=>c.cover},
  {k:'phone',label:'סוג טלפון',t:'multi',opts:['כשר','כשר מסונן','חכם עם סינון'],get:c=>c.phone}]},
 {id:'avail',title:'זמינות והגדרות',fields:[
  {k:'setting',label:'הגדרת הצעות',t:'multi',opts:['פתוח להצעות מכולם','רק הצעות מלאות','רק דרך שדכן'],get:c=>c.setting},
  {k:'avail',label:'פנוי להצעות',t:'bool',yes:'פנוי להצעות בלבד',no:'לא פנוי כרגע',get:c=>c.avail}]}
];
const FIELDS=GROUPS.flatMap(g=>g.fields);
const SAVED='hs_filter_saved';
let F=MODE==='search'?(P.load(SAVED,{})||{}):{};
let sort=MODE==='search'?'match':'random';
const favs=new Set(P.load('hs_favs',pool.filter(c=>c.fav).map(c=>c.id)));
const hid=new Set(P.load('hs_hidden',[]));
const saveFavs=()=>P.save('hs_favs',[...favs]);
const saveHid=()=>P.save('hs_hidden',[...hid]);

function isActive(f){const v=F[f.k];if(!v)return false;
  if(f.t==='multi')return !!(v.multi&&v.multi.length);
  if(f.t==='rng')return (v.min!==''&&v.min!=null)||(v.max!==''&&v.max!=null);
  return !!v.v}
const anyActive=()=>FIELDS.some(isActive);
function matches(c){
  return FIELDS.every(f=>{
    if(!isActive(f))return true;const v=F[f.k],x=f.get(c);
    if(f.t==='multi')return Array.isArray(x)?x.some(y=>v.multi.includes(y)):v.multi.includes(x);
    if(f.t==='rng')return (v.min===''||v.min==null||x>=+v.min)&&(v.max===''||v.max==null||x<=+v.max);
    if(f.t==='sel')return x===v.v;
    return v.v==='yes'?!!x:!x;
  });
}
function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h}
const seed=Math.floor(Date.now()/60000);
function ordered(list){
  const a=list.slice();
  if(sort==='match')a.sort((x,y)=>y.match-x.match);
  else if(sort==='age')a.sort((x,y)=>x.age-y.age);
  else a.sort((x,y)=>hash(x.id+seed)-hash(y.id+seed));
  return a;
}

/* שלד העמוד */
const T={
 search:{h:'חיפוש שידוך',sub:'חיפוש אנונימי במאגר. הפרטים המזהים נחשפים רק בהתעניינות הדדית.'},
 favorites:{h:'המועדפים שלי',sub:'מועמדים שסימנת בכוכב, לעיון חוזר.'},
 hidden:{h:'מועמדים/ות שהסתרתי',sub:'כרטיסים שהוסתרו לא יופיעו בחיפוש. אפשר לשחזר בכל עת.'}
}[MODE];
const filterHtml=MODE==='search'?'<aside class="card filters" id="filters" aria-label="סינון"><h2>סינון</h2><div id="groups"></div><div class="f-actions"><button class="btn ghost sm" id="reset" type="button">איפוס</button><button class="btn sm" id="saveF" type="button">שמירת סינון</button></div></aside>':'';
main.innerHTML='<div class="pg-head"><div><h1>'+T.h+'</h1><p>'+T.sub+'</p></div>'+(MODE==='search'?'<button class="btn ghost sm filter-toggle" id="ftoggle" aria-expanded="false" aria-controls="filters" type="button">🎛 סינון</button>':'')+'</div>'+
 '<div class="privacy-note" role="note"><b>פרטיות:</b> כל הכרטיסים אנונימיים עד התעניינות הדדית. שמות, תמונות ופרטי קשר נחשפים רק כששני הצדדים מתעניינים.</div>'+
 (MODE==='search'?'<div class="tip" role="note">המלצה: הימנעו מסינונים מיותרים, כל סינון מצמצם את התוצאות.</div>':'')+
 '<div class="'+(MODE==='search'?'srch':'')+'">'+filterHtml+'<section aria-label="תוצאות"><div class="res-bar"><h2 id="count" aria-live="polite"></h2><div style="display:flex;gap:8px;align-items:center"><label for="sort" style="margin:0">מיון:</label><select id="sort"></select></div></div><div id="reco"></div><div id="list"></div></section></div>';

const sortEl=main.querySelector('#sort');
sortEl.innerHTML=MODE==='search'?'<option value="match">לפי התאמה</option><option value="age">לפי גיל</option><option value="random">אקראי</option>':'<option value="random">אקראי</option><option value="age">לפי גיל</option>';
sortEl.value=sort;sortEl.onchange=()=>{sort=sortEl.value;render()};

/* פאנל סינון */
function fieldHtml(f){
  const v=F[f.k]||{},id='f_'+f.k;
  if(f.t==='multi')return '<fieldset class="field" style="border:0;padding:0;margin:0 0 10px"><legend style="font-weight:600;font-size:.95rem;margin-bottom:2px">'+f.label+'</legend><div class="checks">'+f.opts.map(o=>'<label class="check"><input type="checkbox" data-k="'+f.k+'" data-multi="'+esc(o)+'"'+((v.multi||[]).includes(o)?' checked':'')+'>'+esc(o)+'</label>').join('')+'</div></fieldset>';
  if(f.t==='rng')return '<div class="field"><label for="'+id+'">'+f.label+'</label><div class="rng"><input id="'+id+'" type="number" inputmode="numeric" min="'+f.min+'" max="'+f.max+'" placeholder="מ-'+f.min+'" aria-label="'+f.label+' מינימום" data-k="'+f.k+'" data-r="min" value="'+(v.min==null?'':v.min)+'"><input type="number" inputmode="numeric" min="'+f.min+'" max="'+f.max+'" placeholder="עד '+f.max+'" aria-label="'+f.label+' מקסימום" data-k="'+f.k+'" data-r="max" value="'+(v.max==null?'':v.max)+'"></div></div>';
  const opts=f.t==='bool'?[['','הכל'],['yes',f.yes],['no',f.no]]:[['','הכל']].concat(f.opts.map(o=>[o,o]));
  return '<div class="field"><label for="'+id+'">'+f.label+'</label><select id="'+id+'" data-k="'+f.k+'" data-v="1">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+((v.v||'')===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></div>';
}
function buildFilters(){
  const box=main.querySelector('#groups');if(!box)return;
  box.innerHTML=GROUPS.map(g=>'<details'+(g.open?' open':'')+'><summary>'+g.title+'</summary>'+g.fields.map(fieldHtml).join('')+'</details>').join('');
}
const fpanel=main.querySelector('#filters');
if(fpanel){
  buildFilters();
  fpanel.addEventListener('input',e=>{
    const t=e.target,k=t.dataset.k;if(!k)return;const f=F[k]=F[k]||{};
    if(t.dataset.multi!==undefined){const o=t.dataset.multi;f.multi=t.checked?(f.multi||[]).concat(o):(f.multi||[]).filter(x=>x!==o)}
    else if(t.dataset.r)f[t.dataset.r]=t.value;
    else f.v=t.value;
    render();
  });
  main.querySelector('#reset').onclick=()=>{F={};buildFilters();render();HS.toast('הסינון אופס')};
  main.querySelector('#saveF').onclick=()=>{P.save(SAVED,F);HS.toast('הסינון נשמר')};
  const tg=main.querySelector('#ftoggle');
  tg.onclick=()=>{const o=fpanel.classList.toggle('open');tg.setAttribute('aria-expanded',o)};
}

/* כרטיסים */
function actions(c){
  const f=favs.has(c.id),h=hid.has(c.id);
  if(MODE==='hidden')return '<button class="btn sm" data-a="restore" type="button">שחזר</button>';
  return '<button class="btn sm" data-a="interest" type="button">אני מתעניינת</button>'+
   '<button class="btn ghost sm" data-a="fav" aria-pressed="'+f+'" type="button">'+(f?'★ במועדפים':'☆ מועדף')+'</button>'+
   '<button class="btn ghost sm" data-a="hide" aria-pressed="'+h+'" type="button">🙈 הסתר</button>';
}
const card=c=>HS.candCard(c,{match:MODE==='search',actions:actions(c)});
const empty=(ico,h,p,link)=>'<div class="empty"><span class="ico" aria-hidden="true">'+ico+'</span><h2>'+h+'</h2><p>'+p+'</p>'+(link||'')+'</div>';

function render(){
  const base=pool.filter(c=>MODE==='favorites'?favs.has(c.id)&&!hid.has(c.id):MODE==='hidden'?hid.has(c.id):!hid.has(c.id));
  const res=ordered(base.filter(matches));
  const cnt=main.querySelector('#count'),reco=main.querySelector('#reco'),list=main.querySelector('#list');
  let shown=res,recoList=[];
  if(MODE==='search'){
    if(!anyActive()){recoList=[...res].sort((a,b)=>b.match-a.match).slice(0,3);shown=res.filter(c=>!recoList.includes(c))}
    const total=anyActive()?Math.round(1231*res.length/Math.max(1,base.length)):1231;
    cnt.textContent=total.toLocaleString('en-US')+' תוצאות';
    cnt.insertAdjacentHTML('beforeend',' <small class="muted" style="font-size:.85rem;font-weight:400">(מוצגות '+res.length+' דוגמאות דמה)</small>');
  }else cnt.textContent=res.length+(MODE==='favorites'?' מועדפים':' מוסתרים');
  reco.innerHTML=recoList.length?'<div class="reco"><h2 class="group-title"><span aria-hidden="true">✨</span>הצעות מומלצות עבורך (ניסיוני)</h2><div class="cards">'+recoList.map(card).join('')+'</div></div>':'';
  if(!res.length){
    if(MODE==='hidden'&&!hid.size)list.innerHTML=empty('🙈','0 מוסתרים','עדיין לא הסתרת אף מועמד או מועמדת. כרטיס שתסתירו בחיפוש יופיע כאן, ואפשר יהיה לשחזר אותו.','<a class="btn" href="search.html">לחיפוש שידוך</a>');
    else if(MODE==='favorites'&&!favs.size)list.innerHTML=empty('⭐','אין עדיין מועדפים','סמנו כרטיסים בכוכב בחיפוש כדי לשמור אותם כאן.','<a class="btn" href="search.html">לחיפוש שידוך</a>');
    else if(MODE==='search'&&!anyActive())list.innerHTML=empty('🔍','אין מועמדים להצגה','כל הכרטיסים הוסתרו. אפשר לשחזר אותם בעמוד המוסתרים.','<a class="btn" href="hidden-candidates.html">למוסתרים</a>');
    else list.innerHTML=empty('🔍','לא נמצאו תוצאות','נסו לצמצם את הסינון. כל סינון מצמצם את התוצאות.','');
    return;
  }
  list.innerHTML=(recoList.length&&shown.length?'<h2 class="group-title">כל התוצאות</h2>':'')+(shown.length?'<div class="cards">'+shown.map(card).join('')+'</div>':'');
}

main.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const id=b.closest('[data-id]').dataset.id,a=b.dataset.a;
  if(a==='interest')HS.toast('הסימון נשלח. הפרטים יחשפו אם תהיה התעניינות הדדית');
  else if(a==='fav'){if(favs.has(id)){favs.delete(id);HS.toast('הוסר מהמועדפים')}else{favs.add(id);HS.toast('נוסף למועדפים')}saveFavs();render()}
  else if(a==='hide'){hid.add(id);saveHid();HS.toast('הכרטיס הוסתר. אפשר לשחזר בעמוד "מועמדים/ות שהסתרתי"');render()}
  else if(a==='restore'){hid.delete(id);saveHid();HS.toast('הכרטיס שוחזר');render()}
});
render();
})();

/* הרזומה שלי - לוגיקה משותפת לארבעת העמודים: כותרת מועמד, לשוניות, אחוז מילוי, מודל "איך אחרים רואים אותי", אחסון לפי מועמד */
(function(){
'use strict';
const D=window.HSDATA;
const S=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const J=(k,d)=>{try{const s=S(k);return s?JSON.parse(s):d}catch(e){return d}};
const esc=s=>(window.HS?HS.esc:String)(s==null?'':s);
const CANDS=[{id:'me1',name:D.me.name,def:81},{id:'me2',name:'נעמי ל.',def:69}];
let cur=S('hs_cand'); if(!CANDS.some(c=>c.id===cur)) cur='me1';
const candObj=CANDS.find(c=>c.id===cur);
const key=n=>'hs_'+n+'_'+cur;
const TABS=[['card','my-card.html','פרטי מועמד'],['settings','my-card-settings.html','הגדרות'],['defs','my-card-matches-definitions.html','הגדרת הצעות'],['openness','my-card-openness.html','שאלון פתיחות']];
const AVL={free:'פנויה להצעות',meet:'בפגישות',off:'לא זמינה'};

/* נתוני ברירת מחדל לרזומה (ממולא מ-HSDATA.me) */
function cardDef(){
  const me=D.me, d={
    avatar:'👩',name:me.name,marital:'רווקה',gender:me.gender,idnum:'012345678',birth:'2004-03-14',sector:me.sector,subsector:'ישיבתי',
    address:'רחוב רבי עקיבא 12',city:me.city,languages:['עברית','אנגלית'],living:'בית ההורים',
    give:150000,ask:200000,finNote:'',
    phoneType:'כשר מסונן',openness:'מתון',dress:'צנוע קלאסי',headcover:'פאה',license:'כן',body:'רגיל',height:'165',skin:'בהיר',hair:'חום',
    seeks:'לומד ועובד',traits:'רגועה ונעימה, חברותית ואחראית',hobbies:'קריאה, בישול, טיולים',aspire:'להקים בית של תורה ושמחה',
    partner:'בחור תורני, בעל מידות טובות, שמחבר בין לימוד לחיים.',extra:'',shadchanNote:'',
    edu:[{name:'סמינר "בית יעקב"',main:true,cur:false},{name:'מכללת "מבחר"',main:false,cur:true}],
    work:[{name:'גננת',main:true,cur:true}],
    famStyle:'ליטאי',parents:'נשואים',famOpen:'מתון',
    fName:'יעקב',fOrigin:'ליטאי',fStudy:'ישיבת "פוניבז׳"',fJob:'מלמד',
    mName:'שרה',mOrigin:'ליטאית',mStudy:'סמינר "בית יעקב"',mJob:'מורה',
    siblings:'שישה אחים ואחיות: שניים נשואים, השאר בבית.',famExtra:'',
    phones:[{role:'מחותנים',name:'משפחת כהן',phone:'050-5550101'},{role:'רבנים ומורות',name:'הרב לוי',phone:'052-5550102'}],
    photos:[{name:'michal-1.jpg',status:'אושרה'}],noPhotos:false,meetParents:true,reliable:true
  };
  if(cur==='me2'){Object.assign(d,{name:'נעמי ל.',birth:'2007-06-02',height:'160',idnum:'023456789',hair:'שחור',skin:'חיטתי',give:100000,ask:150000,
    edu:[{name:'סמינר "בייס רחל"',main:true,cur:true}],work:[],photos:[],hobbies:'מוזיקה, ציור',traits:'שקטה ועמוקה',license:'לא'})}
  return d;
}
const card=()=>Object.assign(cardDef(),J(key('card'),{}));
function age(b){if(!b)return '';const t=new Date(b),n=new Date();let a=n.getFullYear()-t.getFullYear();if(n<new Date(n.getFullYear(),t.getMonth(),t.getDate()))a--;return a>0&&a<120?a:''}

/* אחוז מילוי */
const getPct=()=>{const v=parseInt(S(key('fill')),10);return isNaN(v)?candObj.def:v};
function paintPct(p){
  const bar=document.getElementById('mcBar'),tx=document.getElementById('mcPct'),pr=document.getElementById('mcProg');
  if(!bar)return;p=Math.max(0,Math.min(100,Math.round(p)));
  bar.style.width=p+'%';tx.textContent=p+'%';pr.setAttribute('aria-valuenow',p);
}
const setPct=(p,persist)=>{paintPct(p);if(persist)S(key('fill'),String(Math.max(0,Math.min(100,Math.round(p)))))};

/* סגנונות */
const css=document.createElement('style');css.textContent=`
.mc-wrap{max-width:980px;margin:0 auto}
.mc-head{margin-bottom:18px}
.mc-top{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:center}
.mc-name{display:flex;align-items:center;gap:12px;flex:1;min-width:240px}
.mc-name .avatar{width:60px;height:60px;font-size:1.9rem}
.mc-name h1{margin:0;font-size:1.7rem}
.mc-name .sub{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:2px}
.mc-switch{display:flex;align-items:center;gap:8px}
.mc-switch select{width:auto;min-width:140px}
.mc-switch label{margin:0}
.mc-fill{margin-top:14px}
.mc-fill .lbl{display:flex;justify-content:space-between;font-weight:600;margin-bottom:6px}
.mc-fill .progress{height:14px}
.mc-fill .progress>span{transition:width .3s}
.mc-hint{margin:8px 0 0;color:var(--muted);font-size:.93rem}
.mc-wrap .tabs{margin:18px 0 20px}
.mc-wrap details>summary{list-style:none;display:flex;align-items:center;gap:10px}
.mc-wrap details>summary::-webkit-details-marker{display:none}
.mc-wrap details>summary::after{content:"▾";margin-inline-start:auto;color:var(--brand);transition:.15s}
.mc-wrap details[open]>summary::after{transform:rotate(180deg)}
.mc-wrap details>summary h2{margin:0;font-size:1.25rem}
.mc-wrap details[open]>summary{margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.mc-wrap details{padding:14px 20px;box-shadow:var(--shadow)}
.hint{font-size:.85rem;color:var(--muted);margin:3px 0 0}
.err{color:var(--bad);font-size:.88rem;margin:3px 0 0}
[aria-invalid=true]{border-color:var(--bad)!important}
.mc-multi{border:1.5px solid var(--line);border-radius:10px;padding:6px 12px;margin:0;display:flex;flex-wrap:wrap;gap:4px 18px;min-width:0}
.mc-multi legend{padding:0 6px;font-weight:600;font-size:.95rem}
fieldset{min-width:0}
.mc-range{display:flex;align-items:center;gap:12px}
.mc-range input{flex:1;padding:0;accent-color:var(--brand)}
.mc-range output{min-width:110px;font-weight:700;color:var(--brand);text-align:left}
.avatars{display:flex;flex-wrap:wrap;gap:8px;border:0;padding:0;margin:0}
.avatars legend{font-weight:600;margin-bottom:6px;padding:0}
.avatars label{margin:0;cursor:pointer}
.avatars input{position:absolute;opacity:0;width:1px;height:1px}
.avatars span{display:grid;place-items:center;width:54px;height:54px;border-radius:50%;background:var(--brand-l);font-size:1.7rem;border:3px solid transparent}
.avatars input:checked+span{border-color:var(--gold);background:var(--gold-l)}
.avatars input:focus-visible+span{outline:3px solid var(--gold);outline-offset:2px}
.mc-list{display:grid;gap:10px;margin-bottom:10px}
.mc-item{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr)) auto;align-items:end;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.mc-item .chk{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
.mc-item .chk label{margin:0;font-weight:400;display:flex;gap:6px;align-items:center}
.mc-item .field{margin:0}
.mc-add{margin-top:2px}
.mc-actions{position:sticky;bottom:0;background:linear-gradient(transparent,var(--bg) 30%);padding:18px 0 10px;display:flex;gap:10px;flex-wrap:wrap;z-index:5}
.callout{background:var(--gold-l);border:1px solid #e6d3a6;border-radius:12px;padding:12px 16px;margin:0 0 16px}
.callout ul{margin:6px 0 0;padding-inline-start:20px}
.callout.lock{background:#fbe3e1;border-color:#efb8b3}
.mc-dlg{border:0;border-radius:var(--radius);padding:0;width:min(560px,94vw);max-height:90vh;box-shadow:0 10px 50px rgba(0,0,0,.35);color:var(--ink);background:var(--surface)}
.mc-dlg::backdrop{background:rgba(30,10,20,.55)}
.mc-dlg .in{padding:22px;overflow:auto;max-height:90vh}
.mc-dlg .x{float:left;background:none;border:0;font-size:1.6rem;cursor:pointer;line-height:1;color:var(--muted)}
.mc-prev .anon{background:var(--brand-l);border-radius:10px;padding:8px 12px;font-size:.9rem;margin:10px 0}
.mc-prev dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px}
.mc-prev dt{font-weight:700;color:var(--brand)}.mc-prev dd{margin:0}
.mc-prev .hid{color:var(--muted);font-style:italic}
.opt-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.opt-grid .check{margin:2px 0}
.yn{display:flex;gap:18px;flex-wrap:wrap}
.card.sec{margin-bottom:16px}
.card.sec h2{font-size:1.2rem}
@media(max-width:600px){.mc-item{grid-template-columns:1fr}.mc-name h1{font-size:1.35rem}}
`;
document.head.append(css);

/* מודלים */
function dlg(html,cls){
  const d=document.createElement('dialog');d.className='mc-dlg';d.innerHTML='<div class="in '+(cls||'')+'">'+html+'</div>';
  document.body.append(d);d.addEventListener('close',()=>d.remove());
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  if(d.showModal)d.showModal();else d.setAttribute('open','');
  return d;
}
function confirmBox(msg,ok){
  return new Promise(res=>{
    const d=dlg('<h2 id="cfT">אישור</h2><p>'+esc(msg)+'</p><div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn ghost" data-v="0">חזרה</button><button class="btn" data-v="1">'+esc(ok||'אישור')+'</button></div>');
    d.setAttribute('aria-labelledby','cfT');let v=false;
    d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){v=b.dataset.v==='1';d.close()}});
    d.addEventListener('close',()=>res(v));
  });
}
function previewHtml(c){
  const f=c.gender!=='m',num=cur==='me2'?1002:1001;
  const mainOf=a=>{a=(a||[]).filter(x=>x.name);const m=a.find(x=>x.main)||a[0];return m?m.name:''};
  const row=(k,v)=>'<dt>'+k+'</dt><dd>'+(v?esc(v):'<span class="hid">לא מולא</span>')+'</dd>';
  const hasPhoto=!c.noPhotos&&(c.photos||[]).some(p=>p.status==='אושרה');
  return '<button class="x" aria-label="סגירה" data-close>×</button><div class="mc-prev"><h2 id="pvT">איך אחרים רואים אותי?</h2>'+
   '<div class="cand-head"><div class="avatar" aria-hidden="true">'+esc(c.avatar||'👩')+'</div><div><h3 style="margin:0">'+(f?'בחורה':'בחור')+' #'+num+'</h3><div class="tags" style="display:flex;gap:6px;flex-wrap:wrap"><span class="badge">'+esc(c.sector)+'</span>'+(age(c.birth)?'<span class="badge gold">גיל '+age(c.birth)+'</span>':'')+(hasPhoto?'<span class="badge ok">יש תמונה</span>':'')+'</div></div></div>'+
   '<p class="anon">זהו תצוגה אנונימית. שם, ת"ז, כתובת, טלפונים ותמונות מוסתרים עד התעניינות הדדית.</p>'+
   '<dl>'+row('מצב אישי',c.marital)+row('תת מגזר',c.subsector)+row('גובה',c.height?c.height+' ס"מ':'')+row('מראה',[c.body,c.skin,c.hair].filter(Boolean).join(', '))+
   row('לימודים',mainOf(c.edu))+row('עבודה',mainOf(c.work))+row('פתיחות וטלפון',[c.openness,c.phoneType].filter(Boolean).join(', '))+
   row('אופי ותכונות',c.traits)+row('תחביבים',c.hobbies)+row('שאיפות',c.aspire)+row(f?'על בן הזוג שאני מחפשת':'על בת הזוג שאני מחפש',c.partner)+
   '</dl><p class="muted" style="font-size:.85rem;margin-bottom:0">"מסר לשדכנים בלבד" וטלפונים לבירורים אינם מוצגים בתצוגה זו.</p></div>';
}
function openPreview(){
  const c=MC.onPreview?MC.onPreview():card();
  const d=dlg(previewHtml(c));d.setAttribute('aria-labelledby','pvT');
  d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.close()});
}

/* כותרת העמוד */
function head(tab){
  const el=document.getElementById('mc-head');if(!el)return;
  const c=card(),st=S('hs_avail')||'free';
  el.className='mc-head';
  el.innerHTML='<div class="card"><div class="mc-top"><div class="mc-name"><div class="avatar" aria-hidden="true" id="mcAv">'+esc(c.avatar)+'</div><div><h1 id="mcName">'+esc(c.name)+'</h1><div class="sub"><span class="muted">סטטוס:</span><span class="badge ok" id="mcSt">'+AVL[st]+'</span></div></div></div>'+
   '<div class="mc-switch"><label for="mcCand">מועמד/ת:</label><select id="mcCand">'+CANDS.map(x=>'<option value="'+x.id+'"'+(x.id===cur?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>'+
   '<button class="btn gold" id="mcPrev" type="button">👁 איך אחרים רואים אותי?</button></div>'+
   '<div class="mc-fill"><div class="lbl"><span>אחוז מילוי הרזומה</span><span id="mcPct">0%</span></div><div class="progress" id="mcProg" role="progressbar" aria-label="אחוז מילוי הרזומה" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="mcBar" style="width:0"></span></div>'+
   '<p class="mc-hint">ככל שתמלאו יותר, ההתאמה תהיה מדויקת יותר. שדות חובה מסומנים בכוכבית (<span class="req" style="font-weight:700"></span>).</p></div></div>'+
   '<nav aria-label="לשוניות הרזומה"><div class="tabs">'+TABS.map(t=>'<a href="'+t[1]+'"'+(t[0]===tab?' aria-current="page"':'')+'>'+t[2]+'</a>').join('')+'</div></nav>';
  paintPct(getPct());
  el.querySelector('#mcPrev').onclick=openPreview;
  el.querySelector('#mcCand').onchange=e=>{S('hs_cand',e.target.value);location.reload()};
  const av=document.getElementById('avail');if(av)av.addEventListener('change',()=>{document.getElementById('mcSt').textContent=AVL[av.value]});
  const mb=document.querySelector('.me-box b');if(mb)mb.textContent=c.name;
}

const MC=window.MC={cur,key,S,J,esc,card,cardDef,age,getPct,setPct,head,confirm:confirmBox,dlg,openPreview,onPreview:null,
  toast:m=>HS.toast(m)};
})();

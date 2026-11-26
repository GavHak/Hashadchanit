/* מעטפת משותפת: כותרת/תפריט צד/כותרת תחתונה/נגישות/עוגיות. שימוש:
   <body data-shell="public|app" data-active="my-card" data-title="כותרת">
   התוכן נכתב בתוך <main id="main"> בלבד. */
(function(){
const S=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const body=document.body, mode=body.dataset.shell||'public', active=body.dataset.active||'';
const logoSvg='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 35C9 27 4 21 4 14a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 7-5 13-16 21z" fill="currentColor"/></svg>';
const pub=[['index','בית'],['user-guide','איך זה עובד?'],['subscriptions','תוכנית השותפים'],['meeting-places','איפה להיפגש'],['matchmaking-professionals','יועצים ושדכנים'],['articles','טיפים ומאמרים'],['daat-torah','דעת תורה'],['engagements-ads','מאורסים'],['jobs','דרושים'],['contact-us','צור קשר']];
const appNav=[['my-card','📝','הרזומה שלי'],['search','🔍','חיפוש שידוך'],['my_favorites','⭐','המועדפים שלי'],['hidden-candidates','🙈','מועמדים/ות שהסתרתי'],['suggestions','💌','הצעות'],['suggestions-history','🕘','היסטוריית הצעות'],['send-to-friend','🎁','שלחתי לחבר']];
const main=document.getElementById('main'); if(!main) return;
main.setAttribute('tabindex','-1');
const skip=document.createElement('a');skip.className='skip';skip.href='#main';skip.textContent='דלג לתוכן';body.prepend(skip);
const t=body.dataset.title; if(t) document.title=t+' | השדכנית';
const D=window.HSDATA;
if(mode==='public'){
  const h=document.createElement('header');h.className='site-header';
  h.innerHTML='<div class="container"><a class="logo" href="index.html">'+logoSvg+'השדכנית</a><button class="menu-toggle" aria-label="תפריט" aria-expanded="false">☰</button><nav class="nav" aria-label="ראשי">'+
   pub.map(p=>'<a href="'+p[0]+'.html"'+(p[0]===active?' aria-current="page"':'')+'>'+p[1]+'</a>').join('')+'</nav><div class="header-cta"><a class="btn ghost sm" href="suggestions.html">לאזור האישי</a><a class="btn sm" href="signup.html">הרשמה חינם</a></div></div>';
  main.before(h);
  const mt=h.querySelector('.menu-toggle');mt.onclick=()=>{const o=h.querySelector('.nav').classList.toggle('open');mt.setAttribute('aria-expanded',o)};
  const f=document.createElement('footer');f.className='site-footer';
  f.innerHTML='<div class="container"><div class="cols"><div><h3>השדכנית</h3><p>מיזם שידוכים מקוון לציבור החרדי, בהנהגה רוחנית של גדולי ישראל. הרשמה ושימוש בסיסי חינם.</p></div><div><h3>ניווט</h3><ul><li><a href="user-guide.html">איך זה עובד?</a></li><li><a href="subscriptions.html">מנויים</a></li><li><a href="articles.html">מאמרים</a></li><li><a href="sitemap.html">מפת אתר</a></li></ul></div><div><h3>מסמכים</h3><ul><li><a href="terms.html">תקנון</a></li><li><a href="privacyPolicy.html">מדיניות פרטיות</a></li><li><a href="accessibility.html">הצהרת נגישות</a></li><li><a href="contact-us.html">צור קשר</a></li></ul></div></div><div class="copy">© 2026 השדכנית. כל הנתונים באתר הדגמה הם נתוני דמה.</div></div>';
  main.after(f);
}else{
  const me=D.me;
  const wrap=document.createElement('div');wrap.className='app';
  const sb=document.createElement('aside');sb.className='sidebar';sb.setAttribute('aria-label','תפריט אישי');
  sb.innerHTML='<a class="logo" href="index.html">'+logoSvg+'השדכנית</a><div class="me-box"><b>'+me.name+'</b><div class="status"><span class="dot" id="meDot"></span><span id="meStatus"></span></div></div><ul class="side-nav">'+
   appNav.map(n=>'<li><a href="'+n[0]+'.html"'+(n[0]===active?' aria-current="page"':'')+'><span aria-hidden="true">'+n[1]+'</span>'+n[2]+'</a></li>').join('')+'</ul>';
  const am=document.createElement('div');am.className='app-main';
  const unread=D.notifications.filter(n=>!n.read).length;
  const tb=document.createElement('div');tb.className='topbar';
  tb.innerHTML='<button class="sidebar-toggle" aria-label="תפריט">☰</button><strong>'+(t||'')+'</strong><span class="spacer"></span><div style="position:relative"><button class="bell" aria-label="התראות על הצעות" id="bell">🔔<span class="n">'+unread+'</span></button><div id="notifBox" class="card" style="display:none;position:absolute;left:0;top:44px;width:300px;z-index:60"><b>התראות</b>'+D.notifications.map(n=>'<p style="margin:8px 0;border-bottom:1px solid var(--line);padding-bottom:6px"><span>'+n.text+'</span><br><small class="muted">'+n.time+'</small></p>').join('')+'</div></div><label for="avail" class="muted" style="margin:0">סטטוס:</label><select id="avail" aria-label="סטטוס זמינות"><option value="free">פנוי/ה להצעות</option><option value="meet">בפגישות</option><option value="off">לא זמין/ה</option></select><a class="btn ghost sm" href="index.html">יציאה</a>';
  main.before(wrap);wrap.append(sb,am);am.append(tb,main);main.classList.add('app-content');
  const st=S('hs_avail')||'free';const sel=tb.querySelector('#avail');sel.value=st;
  const lbl={free:'פנוי/ה להצעות',meet:'בפגישות',off:'לא זמין/ה'};
  const paint=()=>{document.getElementById('meStatus').textContent=lbl[sel.value];document.getElementById('meDot').className='dot '+(sel.value==='free'?'':sel.value==='meet'?'meet':'off')};
  paint();sel.onchange=()=>{S('hs_avail',sel.value);paint();HS.toast('הסטטוס עודכן: '+lbl[sel.value])};
  tb.querySelector('#bell').onclick=()=>{const b=document.getElementById('notifBox');b.style.display=b.style.display==='none'?'block':'none'};
  tb.querySelector('.sidebar-toggle').onclick=()=>sb.classList.toggle('open');
}
/* נגישות */
const root=document.documentElement;
const opts=[['font-up','הגדל גופן'],['font-down','הקטן גופן'],['spacing','ריווח אותיות'],['contrast','ניגודיות גבוהה'],['gray','שחור לבן'],['cursor','סמן גדול'],['guide','מדריך קריאה'],['noanim','בטל אנימציות']];
const st=JSON.parse(S('hs_a11y')||'{"scale":1}');
const guide=document.createElement('div');guide.className='reading-guide';body.append(guide);
document.addEventListener('mousemove',e=>{guide.style.top=(e.clientY-18)+'px'});
function apply(){root.style.setProperty('--fs-scale',st.scale);['spacing','contrast','gray','cursor','noanim'].forEach(k=>root.classList.toggle('a11y-'+k,!!st[k]));guide.style.display=st.guide?'block':'none';
  panel.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',!!st[b.dataset.o]));S('hs_a11y',JSON.stringify(st))}
const btn=document.createElement('button');btn.className='a11y-btn';btn.setAttribute('aria-label','סרגל נגישות');btn.textContent='♿';
const panel=document.createElement('div');panel.className='a11y-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','כלי נגישות');
panel.innerHTML='<h2>נגישות</h2>'+opts.map(o=>'<button data-o="'+o[0]+'" aria-pressed="false">'+o[1]+'</button>').join('')+'<button data-o="reset">איפוס</button><a href="accessibility.html">הצהרת נגישות</a>';
body.append(btn,panel);
btn.onclick=()=>panel.classList.toggle('open');
panel.addEventListener('click',e=>{const o=e.target.dataset&&e.target.dataset.o;if(!o)return;
  if(o==='font-up')st.scale=Math.min(1.5,+(st.scale+.1).toFixed(2));
  else if(o==='font-down')st.scale=Math.max(.8,+(st.scale-.1).toFixed(2));
  else if(o==='reset'){Object.keys(st).forEach(k=>delete st[k]);st.scale=1}
  else st[o]=!st[o];apply()});
apply();
/* עוגיות */
if(!S('hs_cookie')){const c=document.createElement('div');c.className='cookie';c.setAttribute('role','region');c.setAttribute('aria-label','הודעת עוגיות');
  c.innerHTML='<span>האתר משתמש בעוגיות לשיפור החוויה. <a href="privacyPolicy.html">מדיניות פרטיות</a></span><button class="btn gold sm">מסכים/ה</button><button class="btn ghost sm" style="color:#fff;border-color:#fff">רק הכרחיות</button>';
  c.querySelectorAll('button').forEach(b=>b.onclick=()=>{S('hs_cookie','1');c.remove()});body.append(c)}
/* עזרים גלובליים */
window.HS={
  toast(m){const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=m;body.append(e);setTimeout(()=>e.remove(),2600)},
  esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  /* כרטיס מועמד אנונימי. opts: {actions:'html', reveal:bool} */
  candCard(c,opts){opts=opts||{};const f=c.gender==='f';
    return '<article class="card cand" data-id="'+c.id+'"><div class="cand-head"><div class="avatar" aria-hidden="true">'+(f?'👩':'👨')+'</div><div><h3>'+(opts.reveal?HS.esc(c.name):(f?'בחורה':'בחור')+' #'+c.id.slice(1))+'</h3><div class="tags"><span class="badge">'+c.sector+'</span><span class="badge gold">גיל '+c.age+'</span>'+(c.photo?'<span class="badge ok">יש תמונה</span>':'')+(opts.match?'<span class="badge">התאמה '+c.match+'%</span>':'')+'</div></div></div>'+
     '<p><span class="lbl">לימודים: </span>'+HS.esc(c.study.join(', '))+'</p><p><span class="lbl">אופי: </span>'+HS.esc(c.traits)+'</p><p><span class="lbl">תחביבים: </span>'+HS.esc(c.hobbies)+'</p><p><span class="lbl">על '+(f?'בן הזוג שאני מחפשת':'בת הזוג שאני מחפש')+': </span>'+HS.esc(c.about)+'</p><div class="cand-actions">'+(opts.actions||'')+'<a class="btn ghost sm" href="#" data-more="'+c.id+'">לפרטים נוספים</a></div></article>'}
};
document.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(m){e.preventDefault();HS.toast('הפרטים המלאים נחשפים רק לאחר התעניינות הדדית')}});
})();

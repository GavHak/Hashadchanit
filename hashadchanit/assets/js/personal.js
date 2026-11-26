/* עזרים לעמודי האזור האישי: אחסון ומודל */
(function(){
const HSP=window.HSP={
  load(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  modal(o){
    const prev=document.activeElement;
    const bg=document.createElement('div');bg.className='modal-bg';
    bg.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><h2 id="mTitle">'+o.title+'</h2><div class="m-body">'+o.body+'</div></div>';
    const box=bg.firstChild;
    function close(){document.removeEventListener('keydown',key);bg.remove();if(prev&&prev.focus)prev.focus()}
    function key(e){
      if(e.key==='Escape'){close();return}
      if(e.key==='Tab'){const f=box.querySelectorAll('button,input,select,textarea,a[href]');if(!f.length)return;
        const a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
    }
    bg.addEventListener('mousedown',e=>{if(e.target===bg)close()});
    document.addEventListener('keydown',key);
    document.body.append(bg);
    box.querySelectorAll('[data-close]').forEach(b=>b.onclick=close);
    if(o.mount)o.mount(box,close);
    const f=box.querySelector('input,select,textarea,button');if(f)f.focus();
    return close;
  }
};
})();

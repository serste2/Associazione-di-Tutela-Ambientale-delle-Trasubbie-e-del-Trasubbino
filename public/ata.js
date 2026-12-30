const menu = document.getElementById('menu'),drawer = document.getElementById('drawer');
function toggle(open){drawer.hidden=!open;menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(drawer.hidden);
document.addEventListener('click', e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown', e=>{if(e.key==='Escape'&&!drawer.hidden){toggle(false);menu.focus()}});
const film=document.getElementById('film');
if(film){
 const play=document.getElementById('play'),sound=document.getElementById('sound');
 function state(){
  play.innerHTML='<svg width="21" viewBox="0 0 24 24" fill="currentColor"><path d="'+(film.paused?'M5 2L22 12L5 22Z':'M5 3H10V21H5Z M14 3H19V21H14Z')+'"/></svg>';
  play.title=film.paused?'Riproduci video':'Pausa';
  play.setAttribute('aria-label',play.title);
  sound.title=film.muted?'Ascolta il torrente':'Disattiva audio';
  sound.setAttribute('aria-label',sound.title);
  sound.setAttribute('aria-pressed',String(!film.muted));
  document.getElementById('slash').style.display=film.muted?'':'none';
 }
 for(const event of ['play','pause','volumechange'])film.addEventListener(event,state);
 const start=()=>film.play().catch(state);
 play.onclick=()=>film.paused?start():film.pause();
 sound.onclick=()=>{film.muted=!film.muted;if(!film.muted)start()};
 const fallback=()=>{film.hidden=true;play.parentElement.hidden=true};
 film.onerror=fallback;
 if(film.error)fallback();
 state();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start();
}

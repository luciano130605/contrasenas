import { reduce, SETK, st, save, gen, LEVELS, level, crack, canOff, PRESETS, copyText, selectEl, $, esc } from '../lib/generador.js';

// Animaciones: entrada con desenfoque.
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const blurIn = (el, o={}) => el.animate(
  [{opacity:0, filter:`blur(${o.b||10}px)`, transform:`translateY(${o.y??8}px)`}, {opacity:1, filter:'blur(0)', transform:'none'}],
  {duration:o.d||700, delay:o.delay||0, easing:EASE, fill:'backwards'});
let firstShow = true;
const last = {};
const SKIN = {
  meter(bits, lv){
    document.querySelectorAll('.bar i').forEach((i,k)=> i.classList.toggle('f', k<=lv));
    if(reduce) return;
    ['level','bits','off','on'].forEach(id=>{
      const e = $(id), t = e.textContent;
      if(last[id] !== undefined && last[id] !== t) e.animate([{opacity:.25, filter:'blur(5px)'},{opacity:1, filter:'blur(0)'}],{duration:380, easing:EASE});
      last[id] = t;
    });
  },
  show(el, text){
    el.innerHTML = spans(text);
    const s = [...el.children], step = Math.min(20, 480 / s.length), d0 = firstShow ? 320 : 0;
    firstShow = false;
    s.forEach((c,k)=> blurIn(c, {b:8, y:6, d:600, delay:d0 + k*step}));
  }
};

// Controles.
const SK = SKIN;
let cur = '', hidden = false;
const qa = s => [...document.querySelectorAll(s)];
function cls(c){ if(st.mode==='pp' && c===st.sep) return 'sep'; if(/[0-9]/.test(c)) return 'd'; if(/[^A-Za-z0-9 ]/.test(c)) return 's'; return ''; }
function spans(t){ return [...t].map(c=>`<span class="${cls(c)}">${c===' '?'&nbsp;':esc(c)}</span>`).join(''); }
function sync(){
  const pw = st.mode==='pw';
  qa('[data-mode]').forEach(b=>{ const on = b.dataset.mode===st.mode; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); });
  qa('.pw-only').forEach(e=> e.hidden = !pw); qa('.pp-only').forEach(e=> e.hidden = pw);
  if($('len')){ $('len').value = st.len; $('lenOut').textContent = st.len; $('len').style.setProperty('--p', ((st.len-6)/(64-6)*100)+'%'); }
  if($('wc')){ $('wc').value = st.wc; $('wcOut').textContent = st.wc; $('wc').style.setProperty('--p', ((st.wc-3)/(10-3)*100)+'%'); }
  qa('[data-opt]').forEach(i=>{ i.checked = !!st[i.dataset.opt]; i.closest('label')?.classList.toggle('on', i.checked); });
  if($('sep')) $('sep').value = st.sep;
  qa('[data-preset]').forEach(b=>{ const p = PRESETS[b.dataset.preset]; b.classList.toggle('on', st.mode==='pw' && Object.keys(p).every(k=>st[k]===p[k])); });
}
function run(){
  const r = gen(); cur = r.text;
  const el = $('pw'); el.classList.toggle('hide', hidden);
  if(SK.show && !reduce) SK.show(el, r.text, r); else el.innerHTML = spans(r.text);
  const lv = level(r.bits), c = crack(r.bits);
  $('bits').textContent = Math.round(r.bits);
  $('level').textContent = LEVELS[lv];
  document.documentElement.dataset.lv = lv;
  $('off').textContent = c.off; $('on').textContent = c.on;
  if($('pool')) $('pool').textContent = r.pool + (st.mode==='pw' ? ' caracteres posibles' : ' palabras posibles');
  if(SK.meter) SK.meter(r.bits, lv, r);
  if($('msg')) $('msg').textContent = '';
  setCopy(false);
}
function change(p){ Object.assign(st, p); save(); sync(); run(); }
qa('[data-mode]').forEach(b=> b.onclick = ()=> change({mode:b.dataset.mode}));
if($('len')) $('len').oninput = e=> change({len:+e.target.value});
if($('wc')) $('wc').oninput = e=> change({wc:+e.target.value});
qa('[data-opt]').forEach(i=> i.onchange = ()=>{
  const k = i.dataset.opt;
  if(SETK.includes(k) && !i.checked && !canOff(k)){ i.checked = true; const l = i.closest('label'); if(l && !reduce) l.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:240}); if($('msg')) $('msg').textContent = 'Tiene que quedar al menos un tipo de carácter.'; return; }
  change({[k]: i.checked});
});
if($('sep')) $('sep').onchange = e=> change({sep:e.target.value});
qa('[data-preset]').forEach(b=> b.onclick = ()=> change(PRESETS[b.dataset.preset]));
$('regen').onclick = ()=>{ const i = $('regen').querySelector('svg'); if(i && !reduce) i.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:500,easing:'cubic-bezier(.3,.7,.2,1)'}); run(); };
let ct;
function setCopy(done){ const b = $('copy'); b.dataset.done = done; clearTimeout(ct); if(done) ct = setTimeout(()=> b.dataset.done = false, 1600); }
$('copy').onclick = async ()=>{
  if(await copyText(cur)) setCopy(true);
  else { selectEl($('pw')); if($('msg')) $('msg').textContent = 'No se pudo copiar solo: ya quedó seleccionada, usá Ctrl+C.'; }
};
if($('hide')) $('hide').onclick = ()=>{ hidden = !hidden; $('pw').classList.toggle('hide', hidden); $('hide').setAttribute('aria-pressed', hidden); const t = $('hide').querySelector('.t'); if(t) t.textContent = hidden ? 'Mostrar' : 'Ocultar'; };
document.addEventListener('keydown', e=>{ if(e.target.matches('input,select,textarea') && e.target.type!=='checkbox' && e.target.type!=='range') return; if(e.key==='Enter' && !e.target.matches('button')){ run(); } });
sync(); run();

// Selector de modo y entrada al cargar.
const moveSeg = ()=>{ const b = document.querySelector('#seg button.on'), i = $('segi'); if(!b) return; i.style.width = b.offsetWidth+'px'; i.style.transform = `translateX(${b.offsetLeft-3}px)`; };
document.querySelectorAll('[data-mode]').forEach(b=> b.addEventListener('click', moveSeg));
moveSeg(); document.fonts && document.fonts.ready.then(moveSeg); addEventListener('resize', moveSeg);
if(!reduce){
  document.documentElement.classList.remove('intro');
  const h1 = document.querySelector('h1');
  h1.innerHTML = h1.textContent.split(' ').map(w=>`<span style="display:inline-block">${esc(w)}</span>`).join(' ');
  [...h1.children].forEach((w,k)=> blurIn(w, {b:12, y:10, d:800, delay:k*90}));
  blurIn($('seg'), {b:8, y:6, delay:200});
  [...document.querySelectorAll('main > :not(.top)')].forEach((e,k)=> blurIn(e, {b:10, y:12, d:800, delay:180 + k*70}));
}

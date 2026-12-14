// Lógica del generador: azar con crypto.getRandomValues, entropía y tiempos.
import { PALABRAS } from './palabras.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buf = new Uint32Array(1);
function rnd(n){ const lim = Math.floor(0x100000000/n)*n; do { crypto.getRandomValues(buf); } while(buf[0] >= lim); return buf[0] % n; }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const SETS = {up:'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lo:'abcdefghijklmnopqrstuvwxyz', nu:'0123456789', sy:'!@#$%^&*()-_=+[]{};:,.?/~'};
const AMB = 'Il1O0o';
const SETK = ['up','lo','nu','sy'];
const NAMES = {up:'Mayúsculas', lo:'Minúsculas', nu:'Números', sy:'Símbolos', am:'Sin letras que se confunden'};
const WORDS = [...new Set(PALABRAS.split(/\s+/).filter(Boolean))];
const KEY = 'pwgen-opts-v1';
const st = {mode:'pw', len:20, up:true, lo:true, nu:true, sy:true, am:false, wc:5, sep:'-', cap:true, dig:true};
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)||'{}')); } catch(e){}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e){} }
function pools(){ return SETK.filter(k=>st[k]).map(k=> st.am ? [...SETS[k]].filter(c=>!AMB.includes(c)).join('') : SETS[k]); }
function gen(){
  if(st.mode==='pw'){
    const ps = pools(), all = ps.join(''), len = Math.max(st.len, ps.length);
    const o = ps.map(p=>p[rnd(p.length)]);
    while(o.length < len) o.push(all[rnd(all.length)]);
    return {text: shuffle(o).join(''), bits: len*Math.log2(all.length), pool: all.length, all};
  }
  const w = [];
  for(let i=0;i<st.wc;i++){ let x = WORDS[rnd(WORDS.length)]; if(st.cap) x = x[0].toUpperCase()+x.slice(1); w.push(x); }
  let bits = st.wc*Math.log2(WORDS.length);
  if(st.dig){ const i = rnd(w.length); w[i] += String(rnd(100)).padStart(2,'0'); bits += Math.log2(100)+Math.log2(st.wc); }
  return {text: w.join(st.sep), bits, pool: WORDS.length, all: SETS.lo};
}
const LEVELS = ['Débil','Aceptable','Fuerte','Muy fuerte'];
function level(b){ return b<40?0:b<60?1:b<80?2:3; }
function fmt(x){ return x<10 ? x.toFixed(1).replace('.',',').replace(',0','') : Math.round(x).toLocaleString('es-AR'); }
function human(l){
  if(l < 0) return 'al instante';
  const s = 10**l, U = [[60,'segundos'],[3600,'minutos'],[86400,'horas'],[2629800,'días'],[31557600,'meses']];
  if(s < 60) return Math.max(1,Math.round(s))+' segundos';
  for(let i=1;i<U.length;i++) if(s < U[i][0]) return fmt(s/U[i-1][0])+' '+U[i-1][1];
  const y = s/31557600;
  if(y < 1000) return fmt(y)+' años';
  if(y < 1e6) return fmt(y/1e3)+' mil años';
  if(y < 1e9) return fmt(y/1e6)+' millones de años';
  if(y < 1.38e10) return fmt(y/1e9)+' mil millones de años';
  return 'más que la edad del universo';
}
function crack(b){ const h=(b-1)*Math.log10(2); return {off: human(h-11), on: human(h-Math.log10(100/3600))}; }
function canOff(k){ return !st[k] || SETK.filter(x=>st[x]).length > 1; }
const PRESETS = {
  max:{mode:'pw',len:32,up:true,lo:true,nu:true,sy:true,am:false},
  std:{mode:'pw',len:20,up:true,lo:true,nu:true,sy:true,am:false},
  wifi:{mode:'pw',len:16,up:true,lo:true,nu:true,sy:false,am:true},
  pin:{mode:'pw',len:8,up:false,lo:false,nu:true,sy:false,am:false}
};
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; } catch(e){}
  try { const ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); const ok=document.execCommand('copy'); ta.remove(); if(ok) return true; } catch(e){}
  return false;
}
function selectEl(el){ const r=document.createRange(); r.selectNodeContents(el); const s=getSelection(); s.removeAllRanges(); s.addRange(r); }
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export { reduce, SETK, NAMES, WORDS, st, save, gen, LEVELS, level, crack, canOff, PRESETS, copyText, selectEl, $, esc };

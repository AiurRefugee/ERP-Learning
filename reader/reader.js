class LearningNote extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML='<style>:host{color:var(--ink)}section{border:1px solid var(--line);border-left:3px solid var(--accent);background:var(--note);padding:20px 24px;border-radius:8px}summary{cursor:pointer;font-weight:650;color:var(--accent);font-size:15px}small{display:block;color:var(--muted);font-size:12px;margin:8px 0 18px}::slotted(h2){font-size:23px!important;margin:16px 0!important}@media(max-width:780px){section{padding:14px}}</style><section><details open><summary>学习笔记 · AI 辅助讲解</summary><small>补充内容，不属于教材原文</small><slot></slot></details></section>';
  }
}
customElements.define('learning-note',LearningNote);
const toggle=document.querySelector('#outline-toggle'),outline=document.querySelector('#outline'),filter=document.querySelector('#filter'),notes=document.querySelector('#show-notes');
function drawer(open){outline.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>drawer(!outline.classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){drawer(false);toggle.focus()}});
outline.addEventListener('click',e=>{if(e.target.closest('a'))drawer(false)});
filter.addEventListener('input',()=>{const q=filter.value.trim().toLowerCase();for(const c of outline.querySelectorAll('.chapter'))c.hidden=!c.textContent.toLowerCase().includes(q)});
try{notes.checked=localStorage.getItem('erp-reader-notes')!=='false'}catch{}
function showNotes(){document.querySelectorAll('learning-note').forEach(n=>n.hidden=!notes.checked);try{localStorage.setItem('erp-reader-notes',String(notes.checked))}catch{}}
notes.addEventListener('change',showNotes);showNotes();
const links=[...outline.querySelectorAll('.sub')];
function active(){let last=null;for(const link of links){const h=document.getElementById(link.hash.slice(1));if(h&&h.getBoundingClientRect().top<=110)last=link}for(const link of links){if(link===last)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}
window.addEventListener('scroll',active,{passive:true});active();

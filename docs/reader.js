class LearningNote extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:inline-block;vertical-align:middle;margin-inline-start:10px;font:400 13px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      :host([hidden]){display:none}
      button{font:inherit;color:var(--accent);cursor:pointer;border:1px solid var(--line);background:var(--bg);border-radius:5px;padding:4px 9px}
      button:hover{background:var(--active)}button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
      dialog{position:fixed;inset:0 0 0 auto;margin:0;width:min(860px,94vw);height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-left:1px solid var(--line);background:var(--bg);color:var(--ink);box-shadow:-16px 0 60px #0003;overflow:hidden;font:400 16px/1.85 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      dialog[open]{display:flex;flex-direction:column;animation:enter .22s ease-out}dialog::backdrop{background:#0002}
      @keyframes enter{from{transform:translateX(100%)}to{transform:translateX(0)}}
      .head{padding:18px 26px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:18px;justify-content:space-between;flex:none}
      .head strong{display:block;font-size:18px;line-height:1.45}.head small{display:block;font-size:12px;color:var(--muted);margin-top:4px}
      .close{min-width:44px;min-height:44px;font-size:24px;border:0;color:var(--ink)}
      .body{padding:26px;overflow:auto;overscroll-behavior:contain;min-height:0;overflow-wrap:anywhere;flex:1}
      @media(max-width:780px){dialog{width:100vw}.head,.body{padding:16px}}
      @media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}
    </style><button type="button" aria-haspopup="dialog" aria-expanded="false">AI 学习笔记 ↗</button><dialog aria-label="AI 学习笔记"><div class="head"><div><strong></strong><small>AI 辅助讲解 · 非教材原文</small></div><button type="button" class="close" aria-label="关闭学习笔记">×</button></div><div class="body" tabindex="0"><slot></slot></div></dialog>`;
    const trigger=root.querySelector('button'),panel=root.querySelector('dialog');
    root.querySelector('strong').textContent=this.dataset.title||'AI 学习笔记';
    this.panel=panel;
    trigger.addEventListener('click',()=>{if(!panel.open){panel.showModal();trigger.setAttribute('aria-expanded','true');root.querySelector('.close').focus();}});
    root.querySelector('.close').addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();}});
    panel.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(!this.hidden)trigger.focus({preventScroll:true});});
  }
  close(){if(this.panel?.open)this.panel.close()}
}
customElements.define('learning-note',LearningNote);
const toggle=document.querySelector('#outline-toggle'),outline=document.querySelector('#outline'),filter=document.querySelector('#filter'),notes=document.querySelector('#show-notes');
function drawer(open){outline.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>drawer(!outline.classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&outline.classList.contains('open')){drawer(false);toggle.focus()}});
outline.addEventListener('click',e=>{if(e.target.closest('a'))drawer(false)});
filter.addEventListener('input',()=>{const q=filter.value.trim().toLowerCase();for(const c of outline.querySelectorAll('.chapter'))c.hidden=!c.textContent.toLowerCase().includes(q)});
try{notes.checked=localStorage.getItem('erp-reader-notes')!=='false'}catch{}
function showNotes(){document.querySelectorAll('learning-note').forEach(n=>{n.hidden=!notes.checked;if(n.hidden)n.close()});try{localStorage.setItem('erp-reader-notes',String(notes.checked))}catch{}}
notes.addEventListener('change',showNotes);showNotes();
const links=[...outline.querySelectorAll('.sub')];
function active(){let last=null;for(const link of links){const h=document.getElementById(link.hash.slice(1));if(h&&h.getBoundingClientRect().top<=110)last=link}for(const link of links){if(link===last)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}
window.addEventListener('scroll',active,{passive:true});active();

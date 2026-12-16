// Keep the document at exactly the same scroll position and width while the modal is open.
let readerScroll=null;
function lockReaderScroll(){
  if(readerScroll)return;
  const html=document.documentElement,body=document.body;
  readerScroll={x:window.scrollX,y:window.scrollY,style:body.getAttribute('style')};
  const gutter=Math.max(0,window.innerWidth-html.clientWidth);
  html.style.setProperty('--locked-gutter',gutter+'px');
  body.style.position='fixed';
  body.style.top=-readerScroll.y+'px';
  body.style.left=-readerScroll.x+'px';
  body.style.right='var(--locked-gutter)';
  body.style.width='auto';
  html.classList.add('note-open');
}
function unlockReaderScroll(){
  if(!readerScroll)return;
  const html=document.documentElement,body=document.body,old=readerScroll;
  readerScroll=null;
  if(old.style===null)body.removeAttribute('style');else body.setAttribute('style',old.style);
  html.classList.remove('note-open');
  html.style.removeProperty('--locked-gutter');
  window.scrollTo({left:old.x,top:old.y,behavior:'instant'});
}
class LearningNote extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:inline-block;vertical-align:super;margin-inline-start:4px;font:600 11px/1 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      :host([hidden]){display:none}
      button{font:inherit;color:var(--accent);cursor:pointer;border:1px solid var(--line);background:var(--bg);border-radius:5px;padding:4px 9px}
      .trigger{padding:2px 4px;border:0;border-radius:3px;background:var(--active);font-weight:650;line-height:1;letter-spacing:0;white-space:nowrap}
      button:hover{background:var(--active)}button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
      dialog{position:fixed;inset:0 0 0 auto;margin:0;width:min(860px,94vw);height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-left:1px solid var(--line);background:var(--bg);color:var(--ink);box-shadow:-16px 0 60px #0003;overflow:clip;box-sizing:border-box;font:400 16px/1.85 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      dialog[open]{display:flex;flex-direction:column;animation:enter .22s ease-out}dialog::backdrop{background:#0002}
      @keyframes enter{from{transform:translateX(100%)}to{transform:translateX(0)}}
      .head{padding:18px 26px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:18px;justify-content:space-between;flex:none}
      .head strong{display:block;font-size:18px;line-height:1.45}.head small{display:block;font-size:12px;color:var(--muted);margin-top:4px}
      .close{min-width:44px;min-height:44px;font-size:24px;border:0;color:var(--ink)}
      .body{padding:26px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;min-height:0;min-width:0;overflow-wrap:anywhere;flex:1;scrollbar-width:thin;scrollbar-color:var(--scroll-thumb) transparent;box-sizing:border-box}
      .body::-webkit-scrollbar{width:6px}.body::-webkit-scrollbar-track{background:transparent}.body::-webkit-scrollbar-thumb{background:var(--scroll-thumb);border-radius:6px}
      .body:focus-visible{outline:none}
      ::slotted(*){max-width:100%;box-sizing:border-box}
      @media(max-width:780px){dialog{width:100vw}.head,.body{padding:16px}}
      @media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}
    </style><button type="button" class="trigger" aria-label="打开 AI 学习笔记" title="打开 AI 学习笔记" aria-haspopup="dialog" aria-expanded="false">AI</button><dialog aria-label="AI 学习笔记"><div class="head"><div><strong></strong><small>AI 辅助讲解 · 非教材原文</small></div><button type="button" class="close" aria-label="关闭学习笔记">×</button></div><div class="body" tabindex="0"><slot></slot></div></dialog>`;
    const trigger=root.querySelector('button'),panel=root.querySelector('dialog');
    root.querySelector('strong').textContent=this.dataset.title||'AI 学习笔记';
    this.panel=panel;
    trigger.setAttribute('aria-label','打开 AI 学习笔记：'+(this.dataset.title||'补充讲解'));
    trigger.addEventListener('click',()=>{if(!panel.open){lockReaderScroll();try{panel.showModal()}catch(error){unlockReaderScroll();throw error}this.setAttribute('open','');trigger.setAttribute('aria-expanded','true');root.querySelector('.close').focus();}});
    root.querySelector('.close').addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();}});
    panel.addEventListener('close',()=>{this.removeAttribute('open');if(!document.querySelector('learning-note[open]'))unlockReaderScroll();trigger.setAttribute('aria-expanded','false');if(!this.hidden)trigger.focus({preventScroll:true});});
  }
  close(){if(this.panel?.open)this.panel.close()}
}
customElements.define('learning-note',LearningNote);
const toggle=document.querySelector('#outline-toggle'),outline=document.querySelector('#outline'),filter=document.querySelector('#filter');
function drawer(open){outline.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>drawer(!outline.classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&outline.classList.contains('open')){drawer(false);toggle.focus()}});
outline.addEventListener('click',e=>{if(e.target.closest('a'))drawer(false)});
filter.addEventListener('input',()=>{const q=filter.value.trim().toLowerCase();for(const c of outline.querySelectorAll('.chapter'))c.hidden=!c.textContent.toLowerCase().includes(q)});
const links=[...outline.querySelectorAll('.sub')];
function active(){let last=null;for(const link of links){const h=document.getElementById(link.hash.slice(1));if(h&&h.getBoundingClientRect().top<=110)last=link}for(const link of links){if(link===last)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}
window.addEventListener('scroll',active,{passive:true});active();

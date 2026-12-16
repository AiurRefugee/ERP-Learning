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
      .trigger{padding:2px 4px;border:0;border-radius:3px;background:transparent;font-weight:650;line-height:1;letter-spacing:0;white-space:nowrap}
      button:hover{background:var(--active)}button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
      dialog{position:fixed;inset:0 0 0 auto;margin:0;width:min(860px,94vw);height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-left:1px solid var(--line);background:var(--bg);color:var(--ink);box-shadow:-12px 0 40px #0002;overflow:clip;box-sizing:border-box;font:400 16px/1.85 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
      dialog[open]{display:flex;flex-direction:column;animation:enter .22s ease-out}dialog::backdrop{background:#0003}
      @keyframes enter{from{transform:translateX(100%)}to{transform:translateX(0)}}
      .head{padding:16px 28px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:18px;justify-content:space-between;flex:none}
      .head strong{display:block;font-size:21px;line-height:1.45}.head small{display:block;font-size:12px;color:var(--muted);margin-top:4px}
      .close{min-width:44px;min-height:44px;font-size:24px;border:0;color:var(--ink)}
      .body{padding:28px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;min-height:0;min-width:0;overflow-wrap:anywhere;flex:1;scrollbar-width:thin;scrollbar-color:var(--scroll-thumb) transparent;box-sizing:border-box}
      .body::-webkit-scrollbar{width:6px}.body::-webkit-scrollbar-track{background:transparent}.body::-webkit-scrollbar-thumb{background:var(--scroll-thumb);border-radius:6px}
      .body:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
      ::slotted(*){max-width:100%;box-sizing:border-box}
      @media(max-width:780px){dialog{width:100vw}.head,.body{padding:16px}}
      @media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}
    </style><button type="button" class="trigger" aria-label="打开 AI 学习笔记" title="打开 AI 学习笔记" aria-haspopup="dialog" aria-expanded="false">AI</button><dialog aria-label="AI 学习笔记"><div class="head"><div><strong></strong><small>AI 辅助讲解 · 非教材原文</small></div><button type="button" class="close" aria-label="关闭学习笔记">×</button></div><div class="body" tabindex="0"><slot></slot></div></dialog>`;
    const trigger=root.querySelector('button'),panel=root.querySelector('dialog');
    root.querySelector('strong').textContent=this.dataset.title||'AI 学习笔记';
    this.panel=panel;
    trigger.setAttribute('aria-label','打开 AI 学习笔记：'+(this.dataset.title||'补充讲解'));
    // A text range immediately before the note and its AI marker share one dialog.
    // Authors may explicitly wrap a phrase in .ai-note-text; otherwise wrap the
    // preceding inline siblings, stopping at another note or block boundary.
    let textTrigger=this.previousElementSibling;
    if(!textTrigger?.classList.contains('ai-note-text') || textTrigger!==this.previousSibling){
      const nodes=[];
      for(let n=this.previousSibling;n;n=n.previousSibling){
        if(n.nodeType===Node.ELEMENT_NODE && (n.matches('learning-note,.ai-note-text,a,button,input,select,textarea,p,div,ul,ol,table,figure,br') || n.querySelector('a,button,input,select,textarea,learning-note')))break;
        nodes.unshift(n);
      }
      if(nodes.some(n=>n.textContent.trim())){
        textTrigger=document.createElement('span');
        textTrigger.className='ai-note-text';
        this.before(textTrigger);
        nodes.forEach(n=>textTrigger.append(n));
      }else{textTrigger=null}
    }
    let opener=trigger;
    const openNote=(source)=>{
      if(panel.open)return;
      opener=source;
      this.querySelector('mrp-demo')?.sync?.();
      lockReaderScroll();
      try{panel.showModal()}catch(error){unlockReaderScroll();throw error}
      this.setAttribute('open','');
      trigger.setAttribute('aria-expanded','true');
      textTrigger?.setAttribute('aria-expanded','true');
      root.querySelector('.close').focus({preventScroll:true});
    };
    trigger.addEventListener('click',()=>openNote(trigger));
    if(textTrigger){
      textTrigger.setAttribute('role','button');
      textTrigger.tabIndex=0;
      textTrigger.setAttribute('aria-haspopup','dialog');
      textTrigger.setAttribute('aria-expanded','false');
      textTrigger.title='打开 AI 学习笔记';
      textTrigger.addEventListener('click',()=>{
        if(window.getSelection()?.toString())return;
        openNote(textTrigger);
      });
      textTrigger.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();openNote(textTrigger)}
      });
    }
    root.querySelector('.close').addEventListener('click',()=>panel.close());
    panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();}});
    panel.addEventListener('close',()=>{this.removeAttribute('open');if(!document.querySelector('learning-note[open]'))unlockReaderScroll();trigger.setAttribute('aria-expanded','false');textTrigger?.setAttribute('aria-expanded','false');if(!this.hidden&&opener.isConnected)opener.focus({preventScroll:true});});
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
// Documentation navigation: compact chapter tree and a page-local outline.
const currentChapter=outline.querySelector('.chapter-link[aria-current="page"]')?.closest('.chapter');
for(const chapter of outline.querySelectorAll('.chapter')){
  const anchor=chapter.querySelector('.chapter-link'),subs=[...chapter.querySelectorAll('.sub')];
  if(!anchor||!subs.length)continue;
  const row=document.createElement('div');row.className='chapter-row';anchor.before(row);row.append(anchor);
  const children=document.createElement('div');children.className='chapter-children';children.id='current-chapter-sections';chapter.append(children);subs.forEach(s=>children.append(s));
  const button=document.createElement('button');button.className='chapter-toggle';button.type='button';button.setAttribute('aria-label','展开或收起本章小节');button.setAttribute('aria-controls',children.id);button.setAttribute('aria-expanded','true');
  button.innerHTML='<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4 2.5 7.5 6 4 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  row.prepend(button);
  button.addEventListener('click',()=>{children.hidden=!children.hidden;button.setAttribute('aria-expanded',String(!children.hidden))});
}
const toc=document.createElement('nav');toc.id='page-toc';toc.setAttribute('aria-label','本页内容');
const tocTitle=document.createElement('div');tocTitle.className='toc-title';tocTitle.textContent='本页内容';toc.append(tocTitle);
const pageLinks=[];
const sections=[...document.querySelectorAll('article h2[id],article h3[id],article h4[id]')].filter(h=>!h.closest('learning-note'));
const major=sections.filter(h=>h.tagName==='H2');
const outlineHeadings=sections.filter(h=>h.id==='modern-erp'||h.tagName==='H2'||/^\d+\.\d+/.test(h.textContent.trim())||major.length<2);
for(const h of outlineHeadings){
  const a=document.createElement('a');a.href='#'+h.id;
  const copy=h.cloneNode(true);copy.querySelectorAll('learning-note').forEach(n=>n.remove());a.textContent=copy.textContent.trim();
  toc.append(a);pageLinks.push(a);
}
if(pageLinks.length){document.body.append(toc);document.body.classList.add('has-page-toc')}
function markLinks(items){
  let last=null;
  for(const a of items){const h=document.getElementById(a.hash.slice(1));if(h&&h.getBoundingClientRect().top<=105)last=a}
  for(const a of items){if(a===last)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
let pending=false;
function active(){markLinks([...outline.querySelectorAll('.sub')]);markLinks(pageLinks)}
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;active()})}},{passive:true});active();

// Load the native study tools after the original reader has initialized.
for (const file of ['study-data.js','study.js','exercises.js']) {
  const script=document.createElement('script');
  script.async=false;
  script.src=file;
  document.head.append(script);
}

(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
const html=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const file=n=>'chapter-'+String(n).padStart(2,'0')+'.html';
const ch=Number(location.pathname.match(/chapter-(\d+)/)?.[1]||1);
const article=$('article'), head=$('h1',article);
const links=all('.chapter-link'),titles=links.map((a,i)=>{
  const name=({13:'财务管理和成本管理',15:'ERP 转变企业的经营机制'})[i+1];
  if(name)a.lastChild.textContent=name;
  return a.textContent.replace(/^\d+/,'').trim();
});
const title=n=>String(n).padStart(2,'0')+'　'+titles[n-1];
const blocks=root=>all('h1,h2,h3,h4,h5,h6,p,li,tr,figcaption,pre,blockquote',root)
  .filter(b=>!b.closest('learning-note,.source,.pager,.solution,.response')&&!b.querySelector('p,li,tr'));
const parts=blocks(article);
const memory=new Map(), key=k=>'erp.study.'+k;
function get(k,fallback){
  try{return JSON.parse(localStorage.getItem(key(k)))??memory.get(k)??fallback}
  catch{return memory.get(k)??fallback}
}

function set(k,v){
  memory.set(k,v);
  try{localStorage.setItem(key(k),JSON.stringify(v))}
  catch{warning.hidden=false}
}
const warning=document.createElement('small');
warning.textContent='当前浏览器无法保存，请复制重要笔记后再离开。';warning.hidden=true;
const action=(id,label,cls='')=>'<button type="button" class="'+cls+'" data-do="'+html(id)+'">'+label+'</button>';
const row=(id,label,sub='')=>action(id,label+(sub?'<span>'+html(sub)+'</span>':''),'row');
const chapterRow=n=>row('chapter:'+n,html(title(n)));
const tools={home:'学习',search:'搜索全书',terms:'术语索引',term:'术语解释',progress:'阅读记录',related:'关联知识',quiz:'本章自测',practice:'系统实践',lab:'MRP 实验室',notes:'笔记与复习',edit:'摘录与笔记'};
const dialog=document.createElement('dialog');
dialog.className='study-sheet';
dialog.setAttribute('aria-labelledby','study-heading');
dialog.innerHTML='<div class="study-bar"><button data-do="back">返回</button><b id="study-heading"></b><button data-do="full">全屏</button><button data-do="close" aria-label="关闭浮层">关闭</button></div><div class="study-body"></div>';
document.body.append(dialog);
const body=$('.study-body',dialog),bar=$('.study-bar',dialog);
bar.after(warning);
const historyStack=[];
let source,view;
function show(name,arg,back=false){
  if(!dialog.open){
    pick.hidePopover?.();
    drawer(false);source=document.activeElement;lockReaderScroll();
    dialog.showModal();historyStack.length=0;
  }else if(!back&&view)historyStack.push({...view,y:body.scrollTop,query:$('#study-query',body)?.value});
  view={name,arg};
  dialog.dataset.view=name;dialog.classList.remove('full');
  $('b',bar).textContent=tools[name];
  $('[data-do=back]',bar).hidden=!historyStack.length;
  $('[data-do=full]',bar).hidden=name!=='lab';
  $('[data-do=full]',bar).textContent='全屏';
  body.replaceChildren();body.scrollTop=0;
  pages[name](arg);
  const focus=$('[autofocus]',body)||$('[data-do=close]',bar);
  focus.focus({preventScroll:true});
}
dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
});
let afterClose;
dialog.addEventListener('close',()=>{
  $('mrp-demo',body)?.pause?.();unlockReaderScroll();source?.focus({preventScroll:true});
  const fn=afterClose;afterClose=null;fn?.();
});
function leave(fn){if(dialog.open){afterClose=fn;dialog.close()}else fn()}
function go(n,i=0,word='',offset=0){
  leave(()=>{
    if(n!==ch){location.href=file(n)+'#read='+i+'&q='+encodeURIComponent(word)+'&offset='+offset;return}
    const raw=parts[i]||head;
    const b=raw.hidden ? raw.closest('.exercise')||raw : raw;
    const disclosure=b.closest('details');
    if(disclosure)disclosure.open=true;
    window.scrollTo({top:b.getBoundingClientRect().top+scrollY-88+offset,behavior:'instant'});
    b.classList.add('study-found');setTimeout(()=>b.classList.remove('study-found'),1800);
    if(word){
      const start=b.textContent.toLowerCase().indexOf(word.toLowerCase());
      if(start>=0)highlight('study-match',[rangeOf(b,start,word.length)]);
      setTimeout(()=>window.CSS?.highlights?.delete('study-match'),3600);
    }
  })
}
function rangeOf(el,start,len){
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),r=new Range();
  let node,pos=0,found=false;
  while((node=w.nextNode())){
    const end=pos+node.length;
    if(!found&&start<end){r.setStart(node,start-pos);found=true}
    if(found&&start+len<=end){r.setEnd(node,start+len-pos);return r}
    pos=end;
  }
}
function highlight(id,ranges){
  if(window.CSS?.highlights)CSS.highlights.set(id,new Highlight(...ranges.filter(Boolean)));
}
const resume=document.createElement('button');resume.className='study-action study-resume';
$('.aside-head').after(resume);
const progress=n=>get('page.'+n,null);
function updateResume(){
  const last=get('last',null);
  if(last){resume.textContent='继续阅读 · '+last.label+' · '+last.pct+'%';resume.onclick=()=>go(last.n,last.i,'',last.offset)}
}
updateResume();
function currentIndex(){
  let i=0;
  for(let k=0;k<parts.length;k++){
    if(!parts[k].getClientRects().length)continue;
    if(parts[k].getBoundingClientRect().top>105)break;
    i=k;
  }
  return i;
}
function remember(){
  if(readerScroll||scrollY<24)return;
  const i=currentIndex(),b=parts[i];
  let h=i;while(h>0&&!parts[h].matches('h1,h2,h3,h4,h5,h6'))h--;
  const value={n:ch,i,label:parts[h].textContent.trim().slice(0,38),offset:Math.round(88-b.getBoundingClientRect().top),
    pct:Math.min(100,Math.round(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))};
  set('page.'+ch,value);set('last',value);updateResume()
}
let timer;
addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(remember,350)},{passive:true});
addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
const inline=document.createElement('div');inline.className='study-entry';
inline.innerHTML=['related','quiz','practice',...([2,8,9].includes(ch)?['lab']:[])].map(k=>action(k,tools[k],'study-action')).join('');
head.after(inline);
$('header').insertAdjacentHTML('beforeend',action('search','搜索','study-action')+action('home','学习','study-action'));

if(ch===9)$('#s-9-2')?.insertAdjacentHTML('afterend',action('lab','▷  打开 MRP 逐步计算实验','study-action'));
const allSearch=document.createElement('button');
allSearch.className='study-action';allSearch.hidden=true;filter.after(allSearch);
filter.addEventListener('input',()=>{
  allSearch.hidden=!filter.value.trim();allSearch.textContent='在全书中搜索 →';
  allSearch.onclick=()=>show('search',filter.value.trim());
});
filter.placeholder='筛选目录或按回车搜索全书';
filter.addEventListener('keydown',e=>{if(e.key==='Enter')show('search',filter.value)});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('learning-note[open]')){
    e.preventDefault();if(view?.name!=='search'||!dialog.open)show('search');else $('#study-query').focus();
  }
});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-do]');if(!a)return;
  const [id,arg]=a.dataset.do.split(':');
  if(id==='close')return dialog.close();
  if(id==='back'){
    const old=historyStack.pop();show(old.name,old.query??old.arg,true);body.scrollTop=old.y;return
  }
  if(id==='full'){a.textContent=dialog.classList.toggle('full')?'还原':'全屏';return}
  if(id==='chapter')return go(+arg);
  if(id==='jump')return go(...JSON.parse(a.dataset.jump));
  if(id==='term'&&getSelection().toString()&&!dialog.open)return;
  if(id==='gloss')return leave(()=>{location.href=file(21)+'#h-'+arg});
  if(id==='again')return show('quiz',+arg);
  if(id==='ai')return leave(()=>{
    const [target,index]=arg.includes('.')?arg.split('.').map(Number):[2,+arg];
    if(ch!==target)location.href=file(target)+'#note='+index;
    else all('learning-note')[index]?.shadowRoot.querySelector('.trigger').click()
  });
  if(Object.hasOwn(pages,id))show(id,arg);
});
const jump=(args,label,sub)=>row('jump',label,sub).replace('data-do=', 'data-jump="'+html(JSON.stringify(args))+'" data-do=');
const termName=t=>[t[0],t[1]].filter(Boolean).join(' · ');
const words=studyTerms.flatMap((t,i)=>t.slice(0,2).filter(Boolean).map(w=>[w,i])).sort((a,b)=>b[0].length-a[0].length);
const pattern=new RegExp(words.map(([w])=>/^[A-Z]/.test(w)?'\\b'+w+'\\b':w).join('|'),'g');
// Mark only the first occurrence per section. Keep original text nodes selectable.
function annotate(){
  const seen=new Set();
  for(const p of parts){
    if(p.matches('h1,h2,h3,h4')){seen.clear();continue}
    if(!p.matches('p,li')||p.closest('.exercise'))continue;
    const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      if(node.parentElement.closest('button,a,math,code,learning-note,.ai-note-text'))continue;
      const s=node.data,f=document.createDocumentFragment();let pos=0;
      for(const m of s.matchAll(pattern)){
        const i=words.find(([w])=>w===m[0])[1];if(seen.has(i))continue;
        seen.add(i);
        const button=document.createElement('button');button.className='term-link';button.dataset.do='term:'+i;
        button.textContent=m[0];button.title=termName(studyTerms[i]);button.setAttribute('aria-haspopup','dialog');
        f.append(s.slice(pos,m.index),button);pos=m.index+m[0].length;
      }
      if(pos){f.append(s.slice(pos));node.replaceWith(f)}
    }
  }
}
annotate();
const pages={
  home(){
    body.innerHTML='<small>'+html(title(ch))+'</small>'+['progress','notes','terms','related','quiz','practice','lab','search'].map(k=>row(k,tools[k],({
      progress:'继续阅读与各章位置',notes:'摘录、书签、待复习与错题',lab:'逐步演示、预测与情景对比',search:'正文、术语、AI 讲解和实验'
    })[k])).join('')+'<p class="muted">选中正文可划线、记笔记或复制提问。记录仅保存在当前浏览器，清除网站数据会移除记录。</p>'
  },
  term(i){
    const t=studyTerms[i];
    body.innerHTML='<h2>'+termName(t)+'</h2><small>'+t[2]+' · 辅助释义</small><p>'+t[3]+'</p><div class="actions">'+action('gloss:'+t[4],'查看第 21 章原文')+action('search:'+t[1],'全书查找')+'</div>'
  },
  terms(){
    body.innerHTML='<input autofocus type="search" aria-label="查找术语" placeholder="中文、英文或缩写"><div></div>';
    const input=$('input',body);
    (input.oninput=()=>{$('div',body).innerHTML=studyTerms.map((t,i)=>t.slice(0,3).join(' ').toLowerCase().includes(input.value.trim().toLowerCase())?row('term:'+i,termName(t),t[2]):'').join('')||'未收录该术语'})()
  },
  progress(){
    const last=get('last'),lab=get('mrp'),ai=get('ai');
    body.innerHTML='<small>百分比按阅读位置估算</small>'+(last?jump([last.n,last.i,'',last.offset],'继续阅读 · '+html(last.label)):'')+
    (lab?row('lab','继续实验 · 第 '+lab.step+' 步'):'')+(ai?row('ai:'+(ai.ch||2)+'.'+ai.i,'上次讲解 · '+html(ai.name)):'')+
    titles.map((_,i)=>{const n=i+1,p=progress(n);return jump([n,p?.i||0,'',p?.offset||0],html(title(n)),(p?p.pct+'% · '+p.label:'未记录')+(get('quiz.'+n)?.ok?' · 自测已通过':''))}).join('')
  },
  related(){
    const [before,after]=studyLinks[ch-1];
    body.innerHTML='<small>建议阅读顺序</small><h3>前置知识</h3>'+(before.map(chapterRow).join('')||'从这里开始')+
    '<h3>正在阅读</h3><b>'+html(title(ch))+'</b><h3>延伸阅读</h3>'+after.map(chapterRow).join('')+
    '<h3>配套工具</h3>'+row('practice','本章系统实践')+row('quiz','本章自测')+row('lab','MRP 逐步计算')+row('ai:0','AI · 时段式 MRP 的前提与假设')
  },
  practice(){
    const c=studyCases[ch-1];
    body.innerHTML='<small>制造业案例 · '+html(title(ch))+'</small><h2>'+c[0]+'</h2><p>'+c[3]+'</p><h3>在 ERP 中核查</h3><p>'+c[4]+'</p><h3>记录验证结果</h3><p>记下使用的单据号、预期结果、实际结果和差异原因。涉及公司数据时请使用脱敏示例。</p><small>供 CSI 等系统练习，具体字段和流程取决于版本与配置。</small>'+row('quiz','本章自测')+row('related','查看关联知识')
  },
  lab(){
    body.innerHTML='<mrp-demo></mrp-demo>'
  },
  search,quiz,notes,edit
};
let book;
async function loadBook(){
  let pages;
  if(location.protocol==='file:'){
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='local-index.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
    });
    const bytes=Uint8Array.from(atob(window.localBook),s=>s.charCodeAt(0));
    pages=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    delete window.localBook;
  }else{
    pages=await Promise.all(titles.map(async(_,i)=>{
      const response=await fetch(file(i+1));if(!response.ok)throw Error(file(i+1));
      return (await response.text()).match(/<article[^>]*>([\s\S]*?)<\/article>/)[1]
    }));
  }
  return pages.map(s=>{
    const template=document.createElement('template');template.innerHTML=s;
    all('learning-note',template.content).forEach(note=>note.remove());
    return blocks(template.content).map(b=>b.textContent)
  })
}
function search(q=''){
  body.innerHTML='<input id="study-query" autofocus type="search" placeholder="搜索正文、术语或缩写" aria-label="搜索全书"><p role="status"></p><div></div>';
  const input=$('input',body),status=$('[role=status]',body),out=$('div',body);
  input.value=q;
  let limit=32,delay;
  async function run(){
    const query=input.value.trim().toLowerCase();
    const terms=studyTerms.map((t,i)=>[t,i]).filter(([t])=>t.slice(0,3).some(w=>w.toLowerCase().includes(query)));
    const aliases=[query,...terms.filter(([t])=>t.slice(0,3).some(w=>w.toLowerCase()===query)).flatMap(([t])=>t.slice(0,3).filter(Boolean).map(w=>w.toLowerCase()))];
    const matches=s=>aliases.some(w=>s.toLowerCase().includes(w));
    const extras=[['lab','实验 · MRP 逐步计算'],['ai:0','AI · 时段式 MRP 的前提与假设'],['ai:1','AI · 表 2.2 的逐时区计算 MRP'],['ai:2','AI · 为什么说 ERP 已死？ERP is Dead、ERP II 与协同商务'],['ai:4.0','AI · 图号、物料号与版次有什么区别？Drawing No.']];
    out.innerHTML=extras.filter(([,label])=>matches(label)).map(([k,label])=>row(k,label)).join('')+
      (query?terms.map(([t,i])=>row('term:'+i,'术语 · '+termName(t))).join(''):'');
    if(!query){status.textContent='输入关键词检索 21 章 · ⌘ K / Ctrl K';return}
    status.textContent='正在检索全书…';
    try{
      const chapters=await(book??=loadBook());
      if(!input.isConnected||input.value.trim().toLowerCase()!==query)return;
      const groups=chapters.map((lines,n)=>{
        const hits=[];
        lines.forEach((line,i)=>{
          const lower=line.toLowerCase(),word=aliases.find(w=>lower.includes(w));
          if(!word)return;
          const pos=lower.indexOf(word);
          hits.push(jump([n+1,i,word],html(title(n+1)),(pos>24?'…':'')+line.slice(Math.max(0,pos-24),pos+68)))
        });return hits
      });
      const count=groups.reduce((n,g)=>n+g.length,0);
      status.textContent=count+' 处正文匹配 · '+groups.filter(g=>g.length).length+' 章';
      let shown=0;
      while(shown<Math.min(limit,count))for(const g of groups)if(g.length&&shown<limit){out.insertAdjacentHTML('beforeend',g.shift());shown++}
      if(count>limit){const more=document.createElement('button');more.textContent='显示更多';more.onclick=()=>{limit+=40;run()};out.append(more)}
    }catch{book=null;status.textContent='全书加载失败，请检查教材文件或网络，再重新输入。'}
  }
  input.oninput=()=>{limit=32;clearTimeout(delay);delay=setTimeout(run,120)};run()
}
function quiz(n=ch){
  const c=studyCases[n-1],state=get('quiz.'+n),choices=n%3===1?[1,2]:[2,1];
  body.innerHTML='<small>'+html(title(n))+' · 补充练习'+(state?.ok?' · 已通过':'')+'</small><h2>'+c[0]+'</h2><form>'+
    choices.map(i=>'<label><input required type="radio" name="choice" value="'+i+'"> '+c[i]+'</label>').join('')+
    '<button class="primary">核对答案</button></form><div role="status"></div>'+chapterRow(n)+(n===ch?row('practice','查看业务案例'):'')+([2,8,9].includes(n)?row('lab','动手计算'):'');
  $('form',body).onsubmit=e=>{
    e.preventDefault();const ok=new FormData(e.target).get('choice')==='1';
    set('quiz.'+n,{ok});
    $('[role=status]',body).innerHTML='<h3>'+(ok?'回答正确':'再想一想 · 已加入错题')+'</h3><p>'+c[3]+'</p><small>'+(ok?'已从错题中移除':'答对后将自动移出错题')+'</small>';
  }
}
const records=()=>get('notes',[]);
function paint(){
  highlight('study-lines',records().filter(r=>r.n===ch&&r.mark).map(r=>{
    const b=parts[r.i];if(!b)return;
    if(Number.isInteger(r.end)&&parts[r.end]){
      const range=rangeOf(b,r.pos,0),last=rangeOf(parts[r.end],0,r.to);
      if(range&&last){range.setEnd(last.endContainer,last.endOffset);return range}
    }
    const pos=b.textContent.slice(r.pos,r.pos+r.quote.length)===r.quote?r.pos:b.textContent.indexOf(r.quote);
    if(pos>=0)return rangeOf(b,pos,r.quote.length)
  }))
}
paint();
const pick=document.createElement('div');pick.className='study-pick';pick.setAttribute('popover','manual');
pick.innerHTML='<button>划线</button><button>笔记</button><button>复习</button><button>复制提问</button>';
document.body.append(pick);
let selection;
function selected(){
  const s=getSelection();
  if(!s.rangeCount||s.isCollapsed||readerScroll||!pick.showPopover)return;
  const range=s.getRangeAt(0),i=parts.findIndex(b=>b.contains(range.startContainer));if(i<0)return;
  const prefix=document.createRange();prefix.selectNodeContents(parts[i]);prefix.setEnd(range.startContainer,range.startOffset);
  const r=range.getBoundingClientRect();
  selection={n:ch,i,pos:prefix.toString().length,quote:s.toString(),mark:true,id:Date.now()};
  const end=parts.findIndex(b=>b.contains(range.endContainer));
  if(end>i){
    const tail=document.createRange();tail.selectNodeContents(parts[end]);tail.setEnd(range.endContainer,range.endOffset);
    Object.assign(selection,{end,to:tail.toString().length});
  }
  pick.showPopover();pick.style.left=Math.max(5,Math.min(innerWidth-pick.offsetWidth-5,r.left))+'px';
  pick.style.top=Math.max(6,Math.min(innerHeight-55,r.top>64?r.top-54:r.bottom+6))+'px';
}
let selectionTimer;
document.addEventListener('selectionchange',()=>{clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{if(getSelection().isCollapsed)pick.hidePopover?.();else selected()},180)});
pick.onpointerdown=e=>e.preventDefault();
pick.onclick=async e=>{
  const k=e.target.textContent,r=selection;if(!r)return;
  if(k==='复制提问'){
    const prompt='我在学习 ERP 教材第 '+r.n+' 章《'+titles[r.n-1]+'》。请结合制造业案例解释这段原文，涉及计算时逐步代入数据。\n'+r.quote;
    try{await navigator.clipboard.writeText(prompt);e.target.textContent='已复制';setTimeout(()=>{e.target.textContent=k;pick.hidePopover?.()},900)}
    catch{window.prompt('请复制提问',prompt)}
    return;
  }
  pick.hidePopover?.();getSelection().removeAllRanges();
  if(k==='笔记')editRecord(r);
  else{r.review=k==='复习';set('notes',[r,...records()]);paint();if(r.review||!window.CSS?.highlights)show('notes')}
};
function editRecord(r){show('edit',r)}
function edit(r){
  body.innerHTML='<blockquote>'+html(r.quote)+'</blockquote><textarea autofocus rows="6" aria-label="笔记内容" placeholder="写下你的理解…">'+html(r.note)+'</textarea>'+
    '<label><input type="checkbox" '+(r.review?'checked':'')+'> 加入复习</label><div class="actions"><button class="primary">保存笔记</button></div>';
  $('.primary',body).onclick=()=>{
    const updated={...r,note:$('textarea',body).value,review:$('input',body).checked};
    set('notes',[updated,...records().filter(x=>x.id!==r.id)]);paint();show('notes',null,true)
  }
}
function notes(){
  const wrong=titles.map((_,i)=>i+1).filter(n=>get('quiz.'+n)?.ok===false);
  body.innerHTML='<small>选中正文即可划线或添加笔记 · 仅保存在本机</small><div class="actions"><button id="bookmark">收藏当前段落</button><button id="review">仅看待复习</button></div><section></section><h3>错题 · '+wrong.length+'</h3>'+wrong.map(n=>row('again:'+n,html(title(n)),studyCases[n-1][0])).join('');
  let review=false;
  const list=$('section',body);
  function draw(){
    list.innerHTML=records().filter(r=>!review||r.review).map(r=>'<div data-record="'+r.id+'">'+jump([r.n,r.i,r.quote],html(title(r.n))+' · '+(r.review?'待复习':r.mark?'摘录':'书签'),r.quote)+'<p>'+html(r.note)+'</p><div class="actions"><button>编辑</button><button>'+(r.review?'已复习':'加入复习')+'</button><button>删除</button></div></div>').join('')||'<p>暂无记录</p>'
  }
  draw();
  $('#bookmark').onclick=()=>{
    const i=currentIndex(),r={id:Date.now(),n:ch,i,quote:parts[i].textContent.slice(0,90)};
    set('notes',[r,...records()]);review=false;$('#review').textContent='仅看待复习';draw()
  };
  $('#review').onclick=e=>{review=!review;e.target.textContent=review?'查看全部':'仅看待复习';draw()};
  list.onclick=e=>{
    const box=e.target.closest('[data-record]');if(!box||e.target.closest('[data-do]'))return;
    const data=records(),r=data.find(x=>x.id===+box.dataset.record);
    switch(e.target.textContent){
      case '编辑':return editRecord(r);
      case '删除':if(!confirm('删除这条本地记录？'))return;data.splice(data.indexOf(r),1);break;
      case '已复习':case '加入复习':r.review=!r.review;break;
      default:return
    }
    set('notes',data);paint();draw()
  }
}
all('learning-note').forEach((note,i)=>{
  note.shadowRoot.querySelector('dialog').addEventListener('close',()=>note.querySelector('mrp-demo')?.pause?.());
  new MutationObserver(()=>{if(note.hasAttribute('open'))set('ai',{name:note.dataset.title,i,ch})}).observe(note,{attributes:true,attributeFilter:['open']});
});
const hash=new URLSearchParams(location.hash.slice(1));
if(hash.has('read')||hash.has('note')){
  const restore=()=>{
    if(hash.has('read'))go(ch,Number(hash.get('read')),hash.get('q'),Number(hash.get('offset')));
    else all('learning-note')[+hash.get('note')]?.shadowRoot.querySelector('.trigger').click();
  };
  if(document.readyState==='complete')restore();else addEventListener('load',restore,{once:true})
}
})();

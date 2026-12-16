// Pure calculation: shared by the simulator and automated tests.
function calculateMRP({initial,lead,safety,moq,gross,scheduled}){
  let stock=initial,raw=initial;
  const releases=Array(gross.length).fill(0),rows=[],exceptions=[];
  gross.forEach((g,i)=>{
    const opening=stock,s=scheduled[i];
    raw+=s-g;
    const before=opening+s-g,net=Math.max(0,safety-before);
    const receipt=net>0?Math.max(net,moq):0;
    stock=before+receipt;
    const release=i+1-lead;
    if(receipt){if(release>=1)releases[release-1]+=receipt;else exceptions.push({period:release,receiptPeriod:i+1,quantity:receipt});}
    rows.push({period:i+1,opening,scheduled:s,gross:g,raw,before,net,receipt,stock,release:receipt?release:null});
  });
  return {rows,releases,exceptions};
}
// Each event reveals exactly one calculation, with operands and result.
const PHASES=['opening','raw','before','net','receipt','stock','release'];
function buildMRPSteps(d){
  const result=calculateMRP(d),steps=[];
  result.rows.forEach((r,i)=>{
    const prior=i?result.rows[i-1]:null,period=r.period;
    const add=(key,title,formula,substitution,value,explanation)=>steps.push({period,key,title,formula,substitution,value,explanation});
    add('opening','结转期初库存','期初库存 = 上期补货后库存','期初库存 = '+(prior?prior.stock:d.initial),r.opening,prior?'结转上一时区的预计期末库存。':'第一个时区直接采用初始库存。');
    add('raw','预测未补货库存','未补货库存 = 上期未补货库存 + 已有接收 − 毛需求',(prior?prior.raw:d.initial)+' + '+r.scheduled+' − '+r.gross+' = '+r.raw,r.raw,'这是教材表 2.2 的库存行，不包含新增计划供应；负数是累计缺口。');
    add('before','计算补货前库存','补货前库存 = 期初库存 + 已有接收 − 毛需求',r.opening+' + '+r.scheduled+' − '+r.gross+' = '+r.before,r.before,r.before<0?'现有供应不足，下一步计算新增净需求。':'计算本期已有供应满足需求后的余额。');
    add('net','计算净需求','净需求 = max(0, 安全库存 − 补货前库存)','max(0, '+d.safety+' − ('+r.before+')) = '+r.net,r.net,r.net?'需要额外安排 '+r.net+' 件供应。':'无需额外补货。');
    add('receipt','计算计划订单接收量','计划接收 = 净需求 > 0 时 max(净需求, MOQ)，否则 0',r.net?'max('+r.net+', '+d.moq+') = '+r.receipt:'净需求 = 0 → 计划接收 = 0',r.receipt,r.net&&r.receipt>r.net?'受最小订货量约束，超出净需求的数量将结转。':'按当前批量规则确定计划接收量。');
    add('stock','计算补货后预计库存','预计期末库存 = 补货前库存 + 计划接收',r.before+' + '+r.receipt+' = '+r.stock,r.stock,'该结果将结转至下一时区；计划接收不代表实际已经入库。');
    add('release','倒排计划订单下达时间','下达时区 = 接收时区 − 提前期',r.receipt?period+' − '+d.lead+' = '+r.release+'；下达 '+r.receipt+' 件':'计划接收 = 0 → 不生成下达订单',r.release,r.receipt?(r.release>=1?'将 '+r.receipt+' 件回填到第 '+r.release+' 时区的计划下达量。':'下达日期早于计划起点，需处理计划异常。'):'没有新增计划订单，无需倒排。');
  });
  return {result,steps};
}
function revealMRP(d,step){
  const {result,steps}=buildMRPSteps(d);
  const done=steps.slice(0,Math.max(0,Math.min(steps.length,step)));
  const known=new Set(done.map(e=>e.period+':'+e.key));
  const releases=Array(d.gross.length).fill(0);
  const releaseKnown=new Set();
  for(const e of done){if(e.key!=='release')continue;const r=result.rows[e.period-1];if(r.receipt&&r.release>=1){releases[r.release-1]+=r.receipt;releaseKnown.add(r.release)}}
  return {result,steps,done,known,releases,releaseKnown,current:done.at(-1)};
}
if(typeof module!=='undefined')module.exports={calculateMRP,buildMRPSteps,revealMRP};
if(typeof HTMLElement!=='undefined'){
class MRPDemo extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const root=this.attachShadow({mode:'open'});
  const defaults={initial:23,lead:4,safety:0,moq:0,gross:[0,20,0,25,0,15,12,0],scheduled:[0,0,30,0,0,0,0,0]};
  root.innerHTML=`<style>
   :host{display:block;font:400 14px/1.65 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:var(--ink);margin-bottom:28px}
   *{box-sizing:border-box}.lab{border:1px solid var(--line);background:var(--bg);padding:20px;border-radius:5px}
   h3{font-size:19px;line-height:1.4;margin:0 0 6px}p{margin:8px 0;color:var(--muted)}.params{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}label{display:block;font-size:12px;color:var(--muted)}
   input{width:100%;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;border-radius:4px;padding:6px;margin-top:4px}input:focus-visible,button:focus-visible{outline:2px solid var(--accent)}
   .scroll{overflow-x:auto;overflow-y:hidden;margin:12px 0;scrollbar-width:thin;scrollbar-color:var(--scroll-thumb) transparent}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:12px;text-align:right;white-space:nowrap}th,td{border-bottom:1px solid var(--line);padding:7px 8px}th:first-child{text-align:left;position:sticky;left:0;background:var(--bg);z-index:1}thead th{color:var(--muted);font-weight:500}td input{min-width:50px;text-align:right}.current{background:var(--active);color:var(--accent);font-weight:600}.pending{color:var(--muted)}.neg{color:#c24138}.positive{color:var(--accent);font-weight:650}
   .controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0}button{font:inherit;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:8px 12px;border-radius:5px;cursor:pointer}button.primary{background:var(--accent);color:var(--bg);border-color:var(--accent)}button:not(:disabled):hover{filter:brightness(.94)}button:disabled{opacity:.42;cursor:default}.progress{margin-left:auto;color:var(--muted)}
   .formula{background:var(--side);padding:14px;margin-top:14px;border-left:2px solid var(--accent);font-variant-numeric:tabular-nums}.formula b{display:block;margin-bottom:6px}.formula div{margin:4px 0}.summary{font-size:13px;margin-top:10px;color:var(--muted)}svg{display:block;width:100%;height:auto;overflow:visible}svg text{font:11px -apple-system,sans-serif;fill:var(--muted)}.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
   .formula{min-height:150px}.formula .rule{color:var(--muted);font-size:13px}.formula .substitution{font-size:clamp(17px,3vw,24px);font-weight:650;line-height:1.55;color:var(--ink);overflow-wrap:anywhere}.formula .explain{font-size:13px;color:var(--muted)}.phase-list{display:flex;gap:4px;flex-wrap:wrap;margin:12px 0;font-size:11px}.phase-list span{padding:4px 7px;border-bottom:2px solid var(--line);color:var(--muted)}.phase-list .done{border-color:var(--accent)}.phase-list .now{background:var(--active);color:var(--accent);font-weight:650}.results td.target{background:var(--active);box-shadow:inset 0 0 0 2px var(--accent);font-weight:700;color:var(--accent)}.results td.operand{background:var(--side);text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:3px}.meter{height:3px;background:var(--line);margin-bottom:10px}.meter span{display:block;height:100%;background:var(--accent)}.phase-list span{white-space:nowrap}
   @media(max-width:520px){.lab{padding:12px}.params{grid-template-columns:repeat(2,minmax(0,1fr))}.progress{margin-left:0}}
  </style><section class="lab"><h3>MRP 逐步计算实验</h3><p>教材表 2.2 · 单物料、固定提前期、无限产能。每点击一次播放，仅执行一项计算并展示公式与数据代入。</p><div class="params">${[['initial','初始库存'],['lead','提前期'],['safety','安全库存'],['moq','最小订货量（0=L4L）']].map(([k,label])=>'<label>'+label+'<input type="number" min="0" max="'+(k==='lead'?20:100000)+'" step="1" data-key="'+k+'" value="'+defaults[k]+'"></label>').join('')}</div><div class="scroll"><table aria-label="供需输入"><thead><tr><th>时区</th>${defaults.gross.map((_,i)=>'<th>'+(i+1)+'</th>').join('')}</tr></thead><tbody>${[['gross','毛需求'],['scheduled','已有接收']].map(([k,label])=>'<tr><th>'+label+'</th>'+defaults[k].map((v,i)=>'<td><input aria-label="'+label+' 时区 '+(i+1)+'" type="number" min="0" max="100000" step="1" data-key="'+k+'" data-i="'+i+'" value="'+v+'"></td>').join('')+'</tr>').join('')}</tbody></table></div><div class="controls"><button data-action="prev">上一步</button><button class="primary" data-action="next" aria-label="播放下一计算步骤">▶ 播放一步</button><button data-action="all">完整计算</button><button data-action="reset">重置</button><span class="progress"></span></div><div class="formula" aria-live="polite"></div><div class="phase-list" aria-label="当前时区计算阶段"></div><div class="scroll" tabindex="0" aria-label="MRP计算结果"><table class="results"></table></div><div class="chart"></div><div class="legend"><span>— 蓝色：补货后预计库存</span><span>– – 灰色：未补货预计库存</span></div><div class="summary" aria-live="polite"></div></section>`;
  let step=0;
  const inputs=[...root.querySelectorAll('input')];
  const read=()=>{const d={gross:[],scheduled:[]};for(const input of inputs){const value=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));const k=input.dataset.key;if(input.dataset.i!==undefined)d[k][Number(input.dataset.i)]=value;else d[k]=value;}return d;};
  const render=()=>{
    const d=read(),state=revealMRP(d,step),{result,steps,known,releases:rels,releaseKnown,current}=state,rows=result.rows;
    const total=steps.length,period=current?.period||0,phase=current?PHASES.indexOf(current.key):-1;
    const visible=rows.filter(r=>known.has(r.period+':stock'));
    root.querySelector('.progress').textContent=step+' / '+total+' 步'+(period?' · 时区 '+period:'');
    root.querySelector('[data-action=prev]').disabled=step===0;
    root.querySelector('[data-action=next]').disabled=step===total;
    const phases=['期初库存','未补货库存','补货前库存','净需求','计划接收','期末库存','提前期倒排'];
    root.querySelector('.phase-list').innerHTML=phases.map((p,i)=>'<span class="'+(i===phase?'now':i<phase?'done':'')+'">'+(i+1)+'. '+p+'</span>').join('');
    const labels=[['opening','期初库存'],['scheduled','已有接收'],['gross','毛需求'],['raw','未补货库存'],['before','补货前库存'],['net','净需求'],['receipt','计划接收'],['stock','补货后库存'],['release','计划下达时区'],['releases','计划下达量']];
    const operands={opening:['stock'],raw:['raw','scheduled','gross'],before:['opening','scheduled','gross'],net:['before'],receipt:['net'],stock:['before','receipt'],release:['receipt']};
    function operand(key,p){
      if(!current)return false;
      if(current.key==='opening')return p===period-1&&key==='stock';
      if(current.key==='raw'&&key==='raw')return p===period-1;
      return p===period&&(operands[current.key]||[]).includes(key);
    }
    root.querySelector('.results').innerHTML='<thead><tr><th>计算项目</th>'+rows.map(r=>'<th class="'+(r.period===period?'current':'')+'">'+r.period+'</th>').join('')+'</tr></thead><tbody>'+labels.map(([key,label])=>'<tr><th>'+label+'</th>'+rows.map((r,i)=>{
      const knownCell=key==='gross'||key==='scheduled'||(key==='releases'?(releaseKnown.has(r.period)||step===total):known.has(r.period+':'+key));
      const v=key==='releases'?rels[i]:r[key];
      const target=current&&((key===current.key&&r.period===period)||(current.key==='release'&&key==='releases'&&rows[period-1].release===r.period&&rows[period-1].receipt>0));
      const cls=(target?'target ':operand(key,r.period)?'operand ':'')+(!knownCell?'pending':v<0?'neg':(key==='net'||key==='receipt'||key==='releases')&&v>0?'positive':'');
      return '<td class="'+cls+'">'+(knownCell?(v??'—'):'·')+'</td>';
    }).join('')+'</tr>').join('')+'</tbody>';
    const r=visible.at(-1);
    root.querySelector('.formula').innerHTML='<div class="meter" aria-hidden="true"><span style="width:'+step/total*100+'%"></span></div>'+(current?'<b>时区 '+period+' · '+(phase+1)+'/7 · '+current.title+'</b><div class="rule">'+current.formula+'</div><div class="substitution">'+current.substitution+'</div><div class="explain">'+current.explanation+'</div>':'<b>准备计算</b><div class="rule">已知数据：初始库存 '+d.initial+'，提前期 '+d.lead+'，安全库存 '+d.safety+'，MOQ '+d.moq+'</div><div class="explain">点击“▶ 播放一步”，开始计算第一个时区。蓝框标记本步结果，下划线标记参与运算的数据。</div>');
    const xs=i=>44+i*76,all=[0,d.initial,...rows.flatMap(r=>[r.raw,r.stock])],lo=Math.min(...all),hi=Math.max(...all),y=v=>132-(v-lo)/(hi-lo||1)*108;
    const line=(key)=>rows.filter(r=>known.has(r.period+':'+key)).map((r,i)=>(i?'L':'M')+xs(r.period-1)+','+y(r[key])).join(' ');
    root.querySelector('.chart').innerHTML='<svg viewBox="0 0 620 158" role="img" aria-label="库存变化趋势"><line x1="44" x2="576" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--line)"/><text x="4" y="'+(y(0)+4)+'">0</text>'+rows.map((r,i)=>'<text x="'+xs(i)+'" y="151" text-anchor="middle">'+r.period+'</text>').join('')+'<path d="'+line('raw')+'" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 4"/><path d="'+line('stock')+'" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'+visible.map((r,i)=>'<circle cx="'+xs(i)+'" cy="'+y(r.stock)+'" r="3.5" fill="var(--accent)"/>').join('')+'</svg>';
    const exceptions=result.exceptions.filter(e=>known.has(e.receiptPeriod+':release'));
    root.querySelector('.summary').textContent='累计计划接收：'+rows.filter(r=>known.has(r.period+':receipt')).reduce((s,r)=>s+r.receipt,0)+' 件'+(r?' · 当前预计库存：'+r.stock+' 件':'')+(exceptions.length?' · 计划异常：'+exceptions.map(e=>e.quantity+' 件需在时区 '+e.period+' 下达（超出计划起点）').join('；'):'');
  };
  inputs.forEach(input=>{input.addEventListener('input',()=>{step=0;render()});input.addEventListener('change',()=>{input.value=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));render()})});
  root.querySelector('.controls').addEventListener('click',e=>{switch(e.target.dataset.action){case 'prev':step=Math.max(0,step-1);break;case 'next':step=Math.min(defaults.gross.length*PHASES.length,step+1);break;case 'all':step=defaults.gross.length*PHASES.length;break;case 'reset':inputs.forEach(input=>{const k=input.dataset.key;input.value=input.dataset.i===undefined?defaults[k]:defaults[k][Number(input.dataset.i)]});step=0;break;default:return;}render()});
  render();
 }
}
customElements.define('mrp-demo',MRPDemo);
}

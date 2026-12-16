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
if(typeof module!=='undefined')module.exports={calculateMRP};
if(typeof HTMLElement!=='undefined'){
class MRPDemo extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const root=this.attachShadow({mode:'open'});
  const defaults={initial:23,lead:4,safety:0,moq:0,gross:[0,20,0,25,0,15,12,0],scheduled:[0,0,30,0,0,0,0,0]};
  root.innerHTML=`<style>
   :host{display:block;font:400 14px/1.65 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:var(--ink);margin-bottom:28px}
   *{box-sizing:border-box}.lab{border:1px solid var(--line);background:var(--bg);padding:18px;border-radius:8px}
   h3{font-size:19px;line-height:1.4;margin:0 0 6px}p{margin:8px 0;color:var(--muted)}.params{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}label{display:block;font-size:12px;color:var(--muted)}
   input{width:100%;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;border-radius:4px;padding:6px;margin-top:4px}input:focus-visible,button:focus-visible{outline:2px solid var(--accent)}
   .scroll{overflow:auto;margin:12px 0}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:12px;text-align:right;white-space:nowrap}th,td{border-bottom:1px solid var(--line);padding:7px 8px}th:first-child{text-align:left;position:sticky;left:0;background:var(--bg);z-index:1}thead th{color:var(--muted);font-weight:500}td input{min-width:50px;text-align:right}.current{background:var(--active);color:var(--accent);font-weight:600}.pending{color:var(--muted)}.neg{color:#c24138}.positive{color:var(--accent);font-weight:650}
   .controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0}button{font:inherit;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:8px 12px;border-radius:5px;cursor:pointer}button.primary{background:var(--accent);color:var(--bg);border-color:var(--accent)}button:disabled{opacity:.42;cursor:default}.progress{margin-left:auto;color:var(--muted)}
   .formula{background:var(--side);padding:14px;margin-top:14px;border-left:2px solid var(--accent);font-variant-numeric:tabular-nums}.formula b{display:block;margin-bottom:6px}.formula div{margin:4px 0}.summary{font-size:13px;margin-top:10px;color:var(--muted)}svg{display:block;width:100%;height:auto;overflow:visible}svg text{font:11px -apple-system,sans-serif;fill:var(--muted)}.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
   @media(max-width:520px){.lab{padding:12px}.params{grid-template-columns:repeat(2,minmax(0,1fr))}.progress{margin-left:0}}
  </style><section class="lab"><h3>MRP 逐时区运算实验</h3><p>教材表 2.2 · 单物料、固定提前期、无限产能。修改参数后立即重新计算。</p><div class="params">${[['initial','初始库存'],['lead','提前期'],['safety','安全库存'],['moq','最小订货量（0=L4L）']].map(([k,label])=>'<label>'+label+'<input type="number" min="0" max="'+(k==='lead'?20:100000)+'" step="1" data-key="'+k+'" value="'+defaults[k]+'"></label>').join('')}</div><div class="scroll"><table aria-label="供需输入"><thead><tr><th>时区</th>${defaults.gross.map((_,i)=>'<th>'+(i+1)+'</th>').join('')}</tr></thead><tbody>${[['gross','毛需求'],['scheduled','已有接收']].map(([k,label])=>'<tr><th>'+label+'</th>'+defaults[k].map((v,i)=>'<td><input aria-label="'+label+' 时区 '+(i+1)+'" type="number" min="0" max="100000" step="1" data-key="'+k+'" data-i="'+i+'" value="'+v+'"></td>').join('')+'</tr>').join('')}</tbody></table></div><div class="controls"><button data-action="prev">上一步</button><button class="primary" data-action="next">下一时区</button><button data-action="all">完整计算</button><button data-action="reset">重置</button><span class="progress"></span></div><div class="scroll" tabindex="0" aria-label="MRP计算结果"><table class="results"></table></div><div class="formula" aria-live="polite"></div><div class="chart"></div><div class="legend"><span>— 蓝色：补货后预计库存</span><span>– – 灰色：未补货预计库存</span></div><div class="summary" aria-live="polite"></div></section>`;
  let step=0;
  const inputs=[...root.querySelectorAll('input')];
  const read=()=>{const d={gross:[],scheduled:[]};for(const input of inputs){const value=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));const k=input.dataset.key;if(input.dataset.i!==undefined)d[k][Number(input.dataset.i)]=value;else d[k]=value;}return d;};
  const render=()=>{
    const d=read(),result=calculateMRP(d),rows=result.rows;
    const visible=rows.slice(0,step),rels=Array(8).fill(0);
    visible.forEach(r=>{if(r.receipt&&r.release>=1)rels[r.release-1]+=r.receipt});
    root.querySelector('.progress').textContent=step+' / 8 时区';
    root.querySelector('[data-action=prev]').disabled=step===0;
    root.querySelector('[data-action=next]').disabled=step===8;
    const labels=[['opening','期初库存'],['scheduled','已有接收'],['gross','毛需求'],['raw','未补货库存'],['before','补货前库存'],['net','净需求'],['receipt','计划接收'],['release','计划下达时区'],['stock','补货后库存'],['releases','计划下达量']];
    root.querySelector('.results').innerHTML='<thead><tr><th>计算项目</th>'+rows.map((r,i)=>'<th class="'+(i===step-1?'current':'')+'">'+r.period+'</th>').join('')+'</tr></thead><tbody>'+labels.map(([key,label])=>'<tr><th>'+label+'</th>'+rows.map((r,i)=>{const known=key==='releases'?step>0:i<step;const v=key==='releases'?rels[i]:r[key];const cls=(i===step-1?'current ':'')+(!known?'pending':v<0?'neg':(key==='net'||key==='receipt'||key==='releases')&&v>0?'positive':'');return '<td class="'+cls+'">'+(known?(v??'—'):'·')+'</td>'}).join('')+'</tr>').join('')+'</tbody>';
    const r=visible.at(-1);
    root.querySelector('.formula').innerHTML=r?'<b>时区 '+r.period+' · 当前计算</b><div>① 补货前库存：'+r.opening+' + '+r.scheduled+' − '+r.gross+' = '+r.before+'</div><div>② 净需求：max(0, '+d.safety+' − ('+r.before+')) = '+r.net+'</div><div>③ 计划接收：'+r.receipt+(r.net&&d.moq>r.net?'（受 MOQ 约束）':'')+'</div><div>④ 预计期末库存：'+r.before+' + '+r.receipt+' = '+r.stock+'</div><div>⑤ 提前期倒排：'+(r.receipt?r.period+' − '+d.lead+' = 时区 '+r.release+'，下达 '+r.receipt+' 件':'无需下达订单')+'</div>':'<b>准备计算</b>点击“下一时区”，从初始库存开始逐步计算；订单倒排会实时回填到较早时区。';
    const xs=i=>44+i*76,all=[0,d.initial,...rows.flatMap(r=>[r.raw,r.stock])],lo=Math.min(...all),hi=Math.max(...all),y=v=>132-(v-lo)/(hi-lo||1)*108;
    const line=(key)=>visible.map((r,i)=>(i?'L':'M')+xs(i)+','+y(r[key])).join(' ');
    root.querySelector('.chart').innerHTML='<svg viewBox="0 0 620 158" role="img" aria-label="库存变化趋势"><line x1="44" x2="576" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--line)"/><text x="4" y="'+(y(0)+4)+'">0</text>'+rows.map((r,i)=>'<text x="'+xs(i)+'" y="151" text-anchor="middle">'+r.period+'</text>').join('')+'<path d="'+line('raw')+'" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="5 4"/><path d="'+line('stock')+'" fill="none" stroke="var(--accent)" stroke-width="2.5"/>'+visible.map((r,i)=>'<circle cx="'+xs(i)+'" cy="'+y(r.stock)+'" r="3.5" fill="var(--accent)"/>').join('')+'</svg>';
    const exceptions=result.exceptions.filter(e=>e.receiptPeriod<=step);
    root.querySelector('.summary').textContent='累计计划接收：'+visible.reduce((s,r)=>s+r.receipt,0)+' 件'+(r?' · 当前预计库存：'+r.stock+' 件':'')+(exceptions.length?' · 计划异常：'+exceptions.map(e=>e.quantity+' 件需在时区 '+e.period+' 下达（超出计划起点）').join('；'):'');
  };
  inputs.forEach(input=>{input.addEventListener('input',render);input.addEventListener('change',()=>{input.value=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));render()})});
  root.querySelector('.controls').addEventListener('click',e=>{switch(e.target.dataset.action){case 'prev':step=Math.max(0,step-1);break;case 'next':step=Math.min(8,step+1);break;case 'all':step=8;break;case 'reset':inputs.forEach(input=>{const k=input.dataset.key;input.value=input.dataset.i===undefined?defaults[k]:defaults[k][Number(input.dataset.i)]});step=0;break;default:return;}render()});
  render();
 }
}
customElements.define('mrp-demo',MRPDemo);
}

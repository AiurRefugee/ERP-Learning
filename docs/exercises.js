// Original questions and disclosures remain readable even with scripting disabled.
(() => {
  const chapter = Number(location.pathname.match(/chapter-(\d+)/)?.[1] || 1);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  for (const group of document.querySelectorAll('.exercise-set')) {
    const questions = [...group.querySelectorAll('.exercise')];
    const info = group.querySelector('.exercise-info');
    const progress = el('span','exercise-count');
    const notice = el('span','exercise-notice','答题记录仅保存在本机');
    const collapse = el('button','exercise-link','收起本组答案');
    collapse.onclick = () => group.querySelectorAll('details[open]').forEach(d => d.open = false);
    info.after(progress);
    progress.after(notice, collapse);
    function update() {
      const done = questions.filter(q => q.hasAttribute('data-done')).length;
      progress.textContent = '已作答 '+done+' / '+questions.length;
    }
    for (const question of questions) {
      const label = question.getAttribute('aria-label');
      const key = question.dataset.key;
      const details = question.querySelector('details');
      const summary = details.querySelector('summary');
      const text = question.querySelector('.exercise-source');
      const storage = 'erp.answers.v1.'+chapter+'.'+question.id;
      const area = el('div','response');
      const controls = el('div','exercise-controls');
      const result = el('span','answer-status');
      result.setAttribute('role','status');
      const reset = el('button','exercise-link','重答');
      const check = el('button','exercise-check','核对答案');
      const multi = key.length>1;
      let value = '';
      try {value = localStorage.getItem(storage)||''} catch {notice.textContent='浏览器无法读取记录'}
      function save(v) {
        value=v;
        result.textContent='';
        details.open=false;
        question.toggleAttribute('data-done',!!value.trim());
        try {
          if (v) localStorage.setItem(storage,v);
          else localStorage.removeItem(storage);
        } catch { notice.textContent='本次作答无法保存，请勿关闭页面' }
        update();
      }
      question.toggleAttribute('data-done',!!value.trim());
      if (key) {
        const choices=el('div','exercise-choices');
        choices.setAttribute('role',multi?'group':'radiogroup');
        choices.setAttribute('aria-label',label+(multi?' 多选':' 单选'));
        const pick = (letter,caption) => {
          const option=el('label','exercise-option');
          const input=el('input','');
          input.type=multi?'checkbox':'radio';
          input.name=storage;
          input.value=letter;
          input.checked=value.includes(letter);
          input.onchange=()=>save([...choices.querySelectorAll('input:checked')].map(i=>i.value).join(''));
          option.append(input,el('strong','',letter));
          if(caption)option.append(el('span','',caption));
          choices.append(option);
        };
        // Transform only complete, plain-text option sets. Keep math, diagrams and tables intact.
        const paragraphs=[...text.children].slice(1);
        const start=paragraphs.findIndex(p=>p.tagName==='P'&&/^A[.．、]/.test(p.textContent.trim()));
        const options=paragraphs.slice(start);
        const matches=[...options.map(p=>p.textContent.trim()).join(' ').matchAll(/(?:^|\s)([A-D])[.．、]\s*(.*?)(?=\s[A-D][.．、]|$)/gs)];
        if(!multi&&start>=0&&options.every(p=>p.tagName==='P'&&!p.children.length)&&
            matches.map(m=>m[1]).join('')==='ABCD'&&matches.every(m=>m[2].trim()&&!m[2].includes('$'))){
          choices.classList.add('exercise-list');
          matches.forEach(m=>pick(m[1],m[2].trim()));
          options.forEach(p=>p.hidden=true);
        }else{
          if(multi)area.append(el('small','','多选 · 选出全部符合项'));
          for(const letter of (multi?'ABCDE':'ABCD'))pick(letter);
        }
        area.append(choices);
        controls.append(check);
        check.onclick=()=>{
          result.textContent=!value?'请先选择选项':value===key?'回答正确':'再想一想，或展开参考答案';
          result.dataset.correct=String(value===key);
        };
      }else{
        const field=el('textarea','exercise-draft');
        field.rows=3;
        field.setAttribute('aria-label',label+' 我的作答');
        field.placeholder='写下你的思路，再展开参考答案对照…';
        field.value=value;
        field.oninput=()=>save(field.value);
        area.append(field);
      }
      reset.onclick=()=>{
        if(!key && value.trim() && !confirm('清空本题的作答内容？'))return;
        area.querySelectorAll('input').forEach(i=>i.checked=false);
        if(!key)area.querySelector('textarea').value='';
        save('');
        area.querySelector('input,textarea').focus({preventScroll:true});
      };
      controls.append(reset,result);
      area.append(controls);
      details.before(area);
      details.addEventListener('toggle',()=>summary.textContent=details.open?'收起参考答案':'查看参考答案');
    }
    update();
  }
})();

"""Compile authored chapters to a v1.7.7 workspace and a standalone reader."""
import json,re,sys,zipfile,html
from pathlib import Path
from graphlib import TopologicalSorter
from upstream.models import Book,BookInputs,Spine,Chapter,Block,Page,Progress
BASE=Path(__file__).resolve().parent
root=Path(sys.argv[1])
out=Path(sys.argv[2])
out.mkdir(exist_ok=True,parents=True)
def read(p):return p.read_text(encoding="utf-8")
def dump(v):return json.dumps(v,ensure_ascii=False,indent=1)
spec=json.loads(read(root/'book.json'))
bid=spec['id']
assert re.fullmatch('[a-zA-Z0-9_-]+',bid)
pages=[];chapters=[];nodes=[];edges=[];seen=set()
for i,ch in enumerate(spec['chapters'],1):
    cid='ch_'+str(i); pid='pg_'+str(i)
    chapter=Chapter(id=cid,order=i,title=ch['title'],summary=ch['summary'],content_type=ch['type'],
      prerequisites=['ch_'+str(j) for j in ch['requires']],page_ids=[pid],learning_objectives=ch['goals'],
      source_anchors=[dict(kind='manual',ref=spec['source'],snippet=ch['pages'])],covers=[])
    chapters.append(chapter)
    for slug,label,desc,target in ch['concepts']:
        nodes.append(dict(id=slug,label=label,chapter_id=cid,description=desc))
        chapter.covers.append(slug)
    page=Page(id=pid,book_id=bid,chapter_id=cid,title=ch['title'],order=i,status='ready',
      content_type=ch['type'],learning_objectives=ch['goals'])
    pages.append(page)
    for part in re.split(r'^@@ ',read(root/f'{i}.md'),flags=re.M):
        if not part.strip():continue
        header,body=part.strip().split('\n',1)
        kind,key,ref,title=header.split('|',3)
        assert re.fullmatch('[a-zA-Z0-9_-]+',key) and key not in seen,key
        seen.add(key)
        bridge=''
        if body.startswith('> '):bridge,body=body[2:].split('\n',1)
        body=body.strip()
        if kind=='section':
            items=re.split(r'^### ',body,flags=re.M)
            intro=items.pop(0).strip()
            subs=[]
            for item in items:
                heading,content=item.strip().split('\n',1)
                subs.append(dict(heading=heading,body='### '+heading+'\n\n'+content.strip()))
            assert intro and subs
            payload=dict(intro=intro,subsections=subs)
        elif kind=='interactive':
            name=body.strip()
            assert re.fullmatch('[a-zA-Z0-9_-]+',name)
            doc=read(root/(name+'.html'))
            assert '</html>' in doc and '<script' in doc and 'http://' not in doc.replace('http://www.w3.org/2000/svg','') and 'https://' not in doc
            payload=dict(code=dict(language='html',content=doc),description=title)
        elif kind=='quiz':
            questions=[]
            for line in body.splitlines():
                qid,q,a,b,c,correct,reason=line.split('|')
                assert correct in ('A','B','C') and qid not in seen
                seen.add(qid)
                questions.append(dict(question_id=qid,question_type='choice',question=q,options=dict(A=a,B=b,C=c),correct_answer=correct,explanation=reason))
            payload=dict(questions=questions)
        elif kind in ('flash_cards','timeline'):
            names=['front','back'] if kind=='flash_cards' else ['date','title','description']
            payload={'cards' if kind=='flash_cards' else 'events':[dict(zip(names,l.split('|'),strict=True)) for l in body.splitlines()]}
        elif kind=='callout':payload=dict(label=title,variant='key_idea',body=body)
        elif kind=='text':payload=dict(body=body,content=body,format='markdown')
        else:raise ValueError(kind)
        if bridge:payload['bridge_text']=bridge
        page.blocks.append(Block(id=key,type=kind,title=title,status='ready',payload=payload,
         source_anchors=[dict(kind='manual',ref=spec['source'],snippet=ref)],params={'focus':title}))
    assert page.blocks and any(b.type.value=='section' for b in page.blocks)
    assert all(n[3] in {b.id for b in page.blocks} for n in ch['concepts'])
    assert all(j<i and j>0 for j in ch['requires'])
assert all(c['concepts'] for c in spec['chapters'])
assert all(re.fullmatch('[a-zA-Z0-9_-]+',n['id']) and n['label'] for n in nodes)
ids={n['id'] for n in nodes}
assert len(ids)==len(nodes)
sorter=TopologicalSorter()
for a,b,why in spec['edges']:
    assert a in ids and b in ids
    sorter.add(b,a);edges.append(dict(src=a,dst=b,relation='depends_on',rationale=why))
list(sorter.static_order())
spine=Spine(book_id=bid,chapters=chapters,concept_graph=dict(nodes=nodes,edges=edges),exploration_summary=spec['description'])
book=Book(id=bid,title=spec['title'],description=spec['description'],sources=[dict(kind='manual',label=spec['source'])],language='zh',depth='deep',status='ready',
 proposal=dict(title=spec['title'],description=spec['description'],scope=spec['source'],estimated_chapters=len(pages),target_level=spec['level']),
 chapter_count=len(chapters),page_count=len(pages))
native={'manifest':book,'spine':spine,'progress':Progress(book_id=bid),'inputs':BookInputs(language='zh',user_intent=spec['description'],source_context=spec['source'])}
native.update({'pages/'+p.id:p for p in pages})
from upstream.graph import render_mermaid
overview=Chapter(id='ch_overview',title='全书概览',order=0,content_type='overview',auto_overview=True,page_ids=['pg_overview'])
index=[dict(id=c.id,title=c.title,summary=c.summary,objectives=c.learning_objectives,order=c.order,content_type=c.content_type.value,page_id=c.page_ids[0]) for c in chapters]
graph=spine.concept_graph
graph_data=graph.model_dump(mode='json')
overview_page=Page(id='pg_overview',book_id=bid,chapter_id=overview.id,title=overview.title,order=0,status='ready',content_type='overview',blocks=[
 Block(id='overview_intro',type='text',title=book.title,status='ready',payload=dict(content=book.description,format='markdown')),
 Block(id='overview_map',type='concept_graph',title='知识图谱',status='ready',params=dict(concept_graph=graph_data,chapter_index=index),
       payload=dict(render_type='concept_graph',code=dict(language='mermaid',content=render_mermaid(graph)),graph=graph_data,
                    index=dict(chapters=index,node_to_chapter={n.id:n.chapter_id for n in graph.nodes})))])
book.page_count+=1
native_spine=spine.model_copy(deep=True)
native_spine.chapters.insert(0,overview)
native.update({'spine':native_spine,'pages/pg_overview':overview_page})

with zipfile.ZipFile(out/'book.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name,obj in native.items():
        raw=obj.model_dump_json(indent=2)
        type(obj).model_validate_json(raw)
        z.writestr('book_'+bid+'/'+name+'.json',raw)
data=dict(spec=spec,spine=spine.model_dump(mode='json'),pages=[p.model_dump(mode='json') for p in pages])
template=read(BASE/'reader.html')
assert template.count('BOOK_DATA_HERE')==1
(out/'index.html').write_text(template.replace('BOOK_DATA_HERE',dump(data).replace('<',r'\u003c')),encoding='utf-8')
print(len(pages),'pages',len(seen),'block and question IDs',len(nodes),'concepts')

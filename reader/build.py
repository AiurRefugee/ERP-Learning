from pathlib import Path
import re, shutil, html, json
import markdown
from bs4 import BeautifulSoup
from urllib.parse import unquote, urlsplit
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output'
SRC=ROOT/'Obsidian'/'ERP'
NOTES=ROOT/'learning-notes'
def render(text):
    return BeautifulSoup(markdown.markdown(text, extensions=['extra','sane_lists','pymdownx.arithmatex'], extension_configs={'pymdownx.arithmatex':{'generic':True}}, output_format='html5'),'html.parser')
def esc(s): return html.escape(str(s),quote=True)
def build():
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT/'images',OUT/'images')
    for f in ['reader.css','reader.js','mrp.js']: shutil.copy2(ROOT/'reader'/f,OUT/f)
    chapters=[]
    for p in sorted(SRC.glob('*.md')):
        cid=p.name.split('_',1)[0]
        soup=render(p.read_text(encoding='utf-8-sig'))
        headings=soup.find_all(re.compile(r'^h[1-6]$'))
        title=headings[0].get_text() if headings else p.stem
        toc=[]; seen=set()
        for i,h in enumerate(headings):
            label=h.get_text()
            match=re.match(r'^\s*(\d+(?:\.\d+)+)(?=\s|[^\d.])',label)
            sid='s-'+match.group(1).replace('.','-') if match else 'h-'+str(i+1)
            if sid in seen: sid+='-'+str(i+1)
            seen.add(sid); h['id']=sid
            toc.append((int(h.name[1]),sid,label))
        for img in soup.find_all('img'):
            src=img.get('src','')
            if src.startswith('../../images/'): img['src']=src[6:]
            img['loading']='lazy'
            path=urlsplit(img.get('src','')).path
            if path.startswith('images/') and not (OUT/unquote(path)).is_file(): print('SOURCE IMAGE MISSING:',p.name,src)
        for t in soup.find_all('table'):
            wrap=soup.new_tag('div',attrs={'class':'table-scroll','tabindex':'0','role':'region','aria-label':'教材表格'})
            t.wrap(wrap)
        for n in sorted((NOTES/cid).glob('*.md')):
            anchor=n.stem.split('__',1)[0]
            target=soup.find(id=anchor)
            if not target: raise ValueError(f'Unknown note anchor: {n}')
            fragment=render(n.read_text(encoding='utf-8'))
            title=fragment.find(re.compile(r'^h[1-6]((cid,title,toc,str(soup),p.name))
    assert len(chapters)==21, 'Expected 21 scanned chapters'
    for i,(cid,title,toc,body,source) in enumerate(chapters):
        nav=[]
        for other,otitle,otoc,_,_ in chapters:
            current=other==cid
            sub=''.join(f'<a class="sub" style="--indent:{max(0,level-2)}" href="#{esc(sid)}">{esc(label)}</a>' for level,sid,label in otoc if level>1) if current else ''
            nav.append(f'<div class="chapter"><a class="chapter-link" href="chapter-{other}.html"'+(' aria-current="page"' if current else '')+f'><span>{other}</span>{esc(otitle)}</a>{sub}</div>')
        prev=f'<a href="chapter-{chapters[i-1][0]}.html">← 上一章</a>' if i else '<span></span>'
        nxt=f'<a href="chapter-{chapters[i+1][0]}.html">下一章 →</a>' if i+1<len(chapters) else '<span></span>'
        page=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="ERP 原版教材与独立学习笔记"><title>{esc(title)} · ERP Learning</title><link rel="stylesheet" href="reader.css"><script defer src="mrp.js"></script><script defer src="reader.js"></script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js"></script></head><body><a class="skip" href="#content">跳到正文</a><header><button id="outline-toggle" aria-expanded="false" aria-controls="outline">☰ 目录</button><a class="brand" href="index.html">ERP Learning</a><span class="top-title">{esc(title)}</span><label class="note-switch"><input type="checkbox" id="show-notes" checked> 学习笔记</label></header><aside id="outline" aria-label="教材目录"><div class="aside-head"><b>教材目录</b><small>21 章 · 原版转写</small></div><label class="search-label" for="filter">筛选目录</label><input id="filter" type="search" placeholder="查找章节"><nav>{''.join(nav)}</nav></aside><main id="content"><article><div class="eyebrow">原版教材 / 第 {cid} 章</div>{body}<footer class="pager">{prev}{nxt}</footer><p class="source">来源：{esc(source)} · 扫描转写文本，未经逐页人工校勘</p></article></main></body></html>'''
        (OUT/f'chapter-{cid}.html').write_text(page,encoding='utf-8')
    (OUT/'index.html').write_text((OUT/'chapter-01.html').read_text(encoding='utf-8'),encoding='utf-8')
    print(f'Built {len(chapters)} chapters')
if __name__=='__main__': build()
))
            component=soup.new_tag('learning-note',attrs={'data-anchor':anchor,'data-title':title.get_text() if title else 'AI 辅助讲解'})
            if anchor=='s-2-2-3' and cid=='02':
                component.append(soup.new_tag('mrp-demo'))
            for table in fragment.find_all('table'):
                table.wrap(soup.new_tag('div',attrs={'class':'table-scroll','tabindex':'0','aria-label':'学习笔记表格'}))
            component.append(fragment)
            wrapper=soup.new_tag('div',attrs={'class':'annotated-heading'})
            target.wrap(wrapper)
            wrapper.append(component)
        chapters.append((cid,title,toc,str(soup),p.name))
    assert len(chapters)==21, 'Expected 21 scanned chapters'
    for i,(cid,title,toc,body,source) in enumerate(chapters):
        nav=[]
        for other,otitle,otoc,_,_ in chapters:
            current=other==cid
            sub=''.join(f'<a class="sub" style="--indent:{max(0,level-2)}" href="#{esc(sid)}">{esc(label)}</a>' for level,sid,label in otoc if level>1) if current else ''
            nav.append(f'<div class="chapter"><a class="chapter-link" href="chapter-{other}.html"'+(' aria-current="page"' if current else '')+f'><span>{other}</span>{esc(otitle)}</a>{sub}</div>')
        prev=f'<a href="chapter-{chapters[i-1][0]}.html">← 上一章</a>' if i else '<span></span>'
        nxt=f'<a href="chapter-{chapters[i+1][0]}.html">下一章 →</a>' if i+1<len(chapters) else '<span></span>'
        page=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="ERP 原版教材与独立学习笔记"><title>{esc(title)} · ERP Learning</title><link rel="stylesheet" href="reader.css"><script defer src="reader.js"></script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js"></script></head><body><a class="skip" href="#content">跳到正文</a><header><button id="outline-toggle" aria-expanded="false" aria-controls="outline">☰ 目录</button><a class="brand" href="index.html">ERP Learning</a><span class="top-title">{esc(title)}</span><label class="note-switch"><input type="checkbox" id="show-notes" checked> 学习笔记</label></header><aside id="outline" aria-label="教材目录"><div class="aside-head"><b>教材目录</b><small>21 章 · 原版转写</small></div><label class="search-label" for="filter">筛选目录</label><input id="filter" type="search" placeholder="查找章节"><nav>{''.join(nav)}</nav></aside><main id="content"><article><div class="eyebrow">原版教材 / 第 {cid} 章</div>{body}<footer class="pager">{prev}{nxt}</footer><p class="source">来源：{esc(source)} · 扫描转写文本，未经逐页人工校勘</p></article></main></body></html>'''
        (OUT/f'chapter-{cid}.html').write_text(page,encoding='utf-8')
    (OUT/'index.html').write_text((OUT/'chapter-01.html').read_text(encoding='utf-8'),encoding='utf-8')
    print(f'Built {len(chapters)} chapters')
if __name__=='__main__': build()

from pathlib import Path
from bs4 import BeautifulSoup
root=Path('output')
pages=sorted(root.glob('chapter-*.html'))
assert len(pages)==21
for p in pages:
    s=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
    assert s.article and s.article.find('h1'),p
    for a in s.select('nav a'):
        href=a['href']
        assert (s.find(id=href[1:]) if href.startswith('#') else (root/href).exists()),(p,href)
s=BeautifulSoup((root/'chapter-02.html').read_text(encoding='utf-8'),'html.parser')
assert len(s.select('learning-note'))==2
assert s.find(id='s-2-2-3') and s.select_one('article table')
assert s.select_one('h4#s-2-2-3 + learning-note > mrp-demo')
assert s.select_one('#s-2-2-2 + learning-note')
print('21 chapters, outline links, MRP notes and tables verified')

"""One-time migration: render existing scanned source into committed static HTML."""
from pathlib import Path
from bs4 import BeautifulSoup
from latex2mathml.converter import convert
import shutil
import build
build.build()
root=build.OUT
count=0
fallback=0
for path in sorted(root.glob('*.html')):
    soup=BeautifulSoup(path.read_text(encoding='utf-8'),'html.parser')
    for script in soup.find_all('script',src=True):
        if 'mathjax' in script['src'].lower(): script.decompose()
    if not soup.find('script',src='mrp.js'):
        script=soup.new_tag('script',src='mrp.js',defer=True)
        soup.find('script',src='reader.js').insert_before(script)
    for formula in soup.select('.arithmatex'):
        text=formula.get_text().strip()
        display=text.startswith(r'\[')
        if text.startswith((r'\[',r'\(')) and text.endswith((r'\]',r'\)')):
            tex=text[2:-2]
        else:
            tex=text
        try:
            math=BeautifulSoup(convert(tex,display='block' if display else 'inline'),'html.parser').find('math')
            if math is None: raise ValueError('No MathML generated')
            annotation=BeautifulSoup('', 'html.parser').new_tag('annotation',encoding='application/x-tex')
            annotation.string=tex
            semantics=soup.new_tag('semantics')
            for child in list(math.contents): semantics.append(child.extract())
            semantics.append(annotation)
            math.append(semantics)
            formula.clear()
            formula.append(math)
            count+=1
        except Exception as exc:
            formula['class']=['formula-source']
            formula['title']='原始公式（TeX）'
            fallback+=1
            print(f'Formula preserved as TeX: {path.name}: {exc}')
    path.write_text(str(soup),encoding='utf-8')
docs=build.ROOT/'docs'
if docs.exists(): raise RuntimeError('docs already exists; refusing overwrite')
shutil.copytree(root,docs)
(docs/'.nojekyll').touch()
print(f'Migrated {count} formulas; {fallback} retained as source TeX')

"""Start an isolated local DeepTutor home without modifying existing books."""
import os,sys,subprocess,zipfile,shutil,tempfile,json
from pathlib import Path
base=Path(__file__).resolve().parent
home=base/'.deeptutor'
exe=shutil.which('deeptutor')
if not exe:sys.exit('Install deeptutor[full]==1.7.7 in the active environment first.')
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable,base/'kit/build.py',base/'book',tmp],check=True)
    library=home/'data/user/workspace/book'
    book_id=json.loads((base/'book/book.json').read_text(encoding='utf-8'))['id']
    dest=library/('book_'+book_id)
    if not dest.exists():
        with zipfile.ZipFile(Path(tmp)/'book.zip') as z:z.extractall(library)
    else:print('Keeping the existing local book and learning records:',dest)
os.environ['DEEPTUTOR_HOME']=str(home)
subprocess.run([exe,'start','--home',str(home)],cwd=home,check=True)

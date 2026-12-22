"""Rebuild the self-contained sample and the private source kit. No API calls."""
import base64
import zipfile
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
project = root / "My_Treat"
read = lambda name: (project / name).read_text()
page = read("planner.html")
style = "/* " + read("assets/OFL.txt") + " */\n" + read("site.css")
js = read("cake.cjs") + "\n" + read("plans.js") + "\n" + read("menu.js") + "\n" + read("offers.js") + "\n" + read("app.js")
# Reuse the hero in the invitation instead of embedding a second copy of the image.
style = style.replace("url(assets/birthday.png)", "var(--birthday)")
js = js.replace("const local=location.protocol==='http:' && location.hostname==='localhost';",
                "const local=false;").replace("start();\n",
                """document.documentElement.style.setProperty('--birthday','url("'+document.querySelector('.hero img').src+'")');
start();
""")
js = js.replace('<a href="lab.html">Open team research and business tools</a>', '')
page = page.replace('<link rel="stylesheet" href="site.css">', '<style>'+style+'</style>')
page = page.replace('<script src="cake.cjs"></script><script src="plans.js"></script><script src="menu.js"></script><script src="offers.js"></script><script src="app.js"></script>', '<script>'+js+'</script>')
page = page.replace('<a href="lab.html">Research &amp; business case ↗</a>', '<small>Offline sample · Use the local server to connect Swiggy</small>')
page = page.replace('My Treat · Swiggy Dineout concept', 'My Treat · Offline preview')
def image_url(path):
    mime={'.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}[Path(path).suffix]
    return 'data:'+mime+';base64,'+base64.b64encode((project/path).read_bytes()).decode('ascii')

# One copy of each large image across both modes. Each document gets identical CSS variables.
pics=['dishes','mains','extras','places','ecfood','sides']
shared=':root{'+''.join('--'+p+':url('+image_url('assets/'+p+'.png')+');' for p in pics)+'}'
def styles(doc):
    for p in pics:
        doc=doc.replace('url(assets/'+p+'.png)','var(--'+p+')')
    for img in ['mark.svg','Geist.woff2']:
        doc=doc.replace('assets/'+img,image_url('assets/'+img))
    return doc

page=page.replace('<a href="index.html">Back to My Treat</a>','')
page=styles(page).replace('assets/birthday.png',image_url('assets/birthday.png'))
assert 'assets/' not in page and 'lab.html' not in page and '<script src=' not in page and 'const local=false;' in page
classic=json.dumps(page.replace('<head>','<head>__SHARED_PICTURES__'),ensure_ascii=False).replace('<',r'\u003c')
planner='<script>window.plannerDoc=()=>('+classic+').replace("__SHARED_PICTURES__",()=>document.getElementById("pics").outerHTML);</script>'

page=read('index.html').replace('<html lang=','<html data-single="true" lang=')
page=page.replace('<link rel="stylesheet" href="site.css"><link rel="stylesheet" href="studio.css">',
    '<style id="pics">'+shared+'</style><style>/* '+read("assets/OFL.txt")+' */\n'+read('site.css').replace('url(assets/birthday.png)','none')+'\n'+read('studio.css')+'</style>')
page=styles(page)
def bundle(match):
    name=match[1]
    code=read(name).replace("const local=location.protocol==='http:' && location.hostname==='localhost';","const local=false;")
    if name=='story.js':
        code=code.replace('assets/feast.png',image_url('assets/feast.png'))
    if name=='assets/three.min.js':
        code='/* '+read('assets/THREE-LICENSE.txt')+' */\n'+code
    return '<script>'+code.replace('</script','<'+chr(92)+'/script')+'</script>'
page=re.sub(r'<script src="([^"]+)"></script>',bundle,page)
page=page.replace('</body>',planner+'</body>')
assert '<script src=' not in page and 'const local=false;' in page and 'assets/' not in page
(root/'My_Treat_Offline.html').write_text(page)
# Restrict the published set to explicit source and research files. No generated sessions or prior builds.
files = ['My_Treat_Finance.pdf','Decision.md','README.md','Start My Treat.command','package_mvp.py']
source = '''Art_direction.md Electronic_City.md Electronic_City.csv Electronic_City_finance.csv Build.md Discounts_and_MCP.md Offer_scenarios.csv Fieldwork.md Investment_case.md app.js audit.py campus.csv data.js guest.html guest.js
index.html planner.html studio.js studio.css spark.js party.js catalog.cjs story.js test/studio.test.mjs
assets/THREE-LICENSE.txt assets/three.min.js assets/feast.png assets/ecfood.png assets/sides.png
lab.css lab.html lab.js listings.csv ordinary.html ordinary.js study.html study.js package-lock.json package.json Finance.swift reproduce.mjs Bengaluru_sources.csv Table_economics.csv
cake.cjs plans.js menu.js offers.js site.css .gitignore assets/Geist.woff2 assets/OFL.txt assets/birthday.png assets/dishes.png
assets/mark.svg assets/mains.png assets/places.png assets/extras.png server/start.mjs server/frequency.mjs server/app.mjs server/dineout.mjs test/ui.test.mjs test/mcp.test.mjs'''.split()
files.extend('My_Treat/'+f for f in source)
files.extend('Previews/'+p+'.png' for p in ['Home','HomeMobile','ElectronicCity','Host','HostMobile','Friend','FriendMobile','HostReview','Deck','Desktop','Mobile','Combos','Guest','Review','Funding','Demos','Cakes','Gift','Offers'])
# The ZIP's offline entry point uses adjacent assets. The single file is also available separately.
out = root / 'My_Treat_MVP.zip'
with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED) as z:
    for file in files:
        if file=='My_Treat/campus.csv':
            z.writestr(file, (root/file).read_text().splitlines()[0]+'\n')
        elif file=='README.md':
            z.writestr(file, (root/file).read_text().replace('[Open the standalone preview](My_Treat_Offline.html)', '[index.html](My_Treat/index.html)'))
        else:
            z.write(root/file,file)
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
    print(len(z.namelist()),'files OK')

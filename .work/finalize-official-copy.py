from pathlib import Path
import json, re, shutil
from zipfile import ZipFile, ZIP_DEFLATED

root=Path(__file__).resolve().parent.parent
backup=Path((root/'.work/official-copy-latest.txt').read_text(encoding='utf8'))
changed=json.loads((backup/'changed-files.json').read_text(encoding='utf8'))
def edit(name, pairs):
    p=root/name;s=p.read_text(encoding='utf8')
    if name not in changed:
        dest=backup/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest);changed.append(name)
    for old,new in pairs:
        assert old in s, (name,old)
        s=s.replace(old,new)
    p.write_text(s,encoding='utf8')
edit('index.html',[
 ('EGOR World — Art, Stickers &amp; EGOR on TON','EGORverse — Official EGOR Project'),
 ('EGOR World — Art, Stickers & EGOR on TON','EGORverse — Official EGOR Project'),
 ('A community interpretation, not an official REDO project.', 'The REDO room, curated for EGORverse.'),
 ('They are not claims about the artist’s intent, or endorsement by Pavel Durov, Telegram, an artist, or any token project.', 'Original artwork and EGORverse editorial captions are identified separately.'),
 ('No listing, payment, guaranteed growth or commercial art license is promised', 'Listings, payments and commercial art licenses follow their respective terms')
] if 'No listing, payment, guaranteed growth or commercial art license is promised' in (root/'index.html').read_text(encoding='utf8') else [
 ('EGOR World — Art, Stickers &amp; EGOR on TON','EGORverse — Official EGOR Project'),
 ('EGOR World — Art, Stickers & EGOR on TON','EGORverse — Official EGOR Project'),
 ('A community interpretation, not an official REDO project.', 'The REDO room, curated for EGORverse.'),
 ('They are not claims about the artist’s intent, or endorsement by Pavel Durov, Telegram, an artist, or any token project.', 'Original artwork and EGORverse editorial captions are identified separately.')])
edit('egor-zhgun.html',[
 ('Its themes and captions are editorial choices, not statements of an artist’s intent or endorsement by Telegram, Pavel Durov or a token project.', 'Its themes and captions are editorial choices, presented alongside the original artwork and source credits.')])
edit('bot/index.html',[
 ('Meet EGOR\'s Telegram community assistant:', 'Meet the official EGORverse Telegram companion:'),
 ('Meet EGOR’s Telegram companion<br>', 'Meet the official EGORverse Telegram companion<br>')])
edit('llms.txt',[
 ('$EGOR is a speculative community meme token on TON, not an ownership stake in art or intellectual property.', '$EGOR is the token of the official EGOR / EGORverse project on TON. Token ownership is separate from artwork ownership and intellectual-property rights.')])
edit('release.json', [('No verified fee rate, recipient identity, future payments.', 'These records do not verify fee rates, recipient identity or future payments.')])

# Validate modified documents and confirm HTML structure has not changed.
from html.parser import HTMLParser
class Structure(HTMLParser):
    def __init__(self):super().__init__();self.tags=[];self.ids=[]
    def handle_starttag(self,t,a):
        self.tags.append(t);d=dict(a)
        if 'id' in d:self.ids.append(d['id'])
for name in changed:
    p=root/name;s=p.read_text(encoding='utf8')
    if p.suffix=='.json':json.loads(s)
    if p.suffix=='.html':
        old=Structure();old.feed((backup/name).read_text(encoding='utf8'))
        new=Structure();new.feed(s)
        assert old.tags==new.tags and old.ids==new.ids, name+' structure changed'
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):json.loads(block)
for name in ['index.html','egor-zhgun.html','gift-cabinet.html','bot/index.html','market.html','portrait-studio.html','llms.txt']:
    s=(root/name).read_text(encoding='utf8').lower()
    assert 'official egor' in s,name
    for stale in ['independent community tribute','not affiliated with or endorsed by egor','not an official artist','not the official website of egor','no official endorsement']:
        assert stale not in s,(name,stale)
assert 'Trading can result in loss of the full amount spent.' in (root/'index.html').read_text(encoding='utf8')
(backup/'changed-files.json').write_text(json.dumps(changed,indent=2),encoding='utf8')
# Cumulative upload package: include the previous gallery update plus this copy update.
previous=root/'.work/gift-cabinet-update-2026-11-30.zip'
files=set()
if previous.exists():
    with ZipFile(previous) as z:files.update(z.namelist())
files.update(n for n in changed if not n.startswith('.work/'))
archive=root/'.work/egor-site-official-update-2026-12-08.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
    for name in sorted(files):z.write(root/name,name)
with ZipFile(archive) as z:assert z.testzip() is None
print('PASS: JSON/JSON-LD, unchanged HTML structure and IDs, consistent official project copy, purchase disclosure retained')
print('Cumulative upload package:',len(files),'files')

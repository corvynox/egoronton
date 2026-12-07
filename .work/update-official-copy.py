"""Apply owner-approved EGORverse identity copy, preserving artwork credits."""
from pathlib import Path
import datetime, shutil, json, hashlib

root = Path(__file__).resolve().parent.parent
backup = root / '.work' / ('official-copy-backup-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S'))
backup.mkdir()
replacements = {
 'Explore EGOR World, an independent tribute to Egor Zhgun: Utya sticker references, art, a portrait maker and the $EGOR community on TON.': 'Welcome to the official EGOR / EGORverse project website. Explore art, Telegram gifts, stickers, games and the $EGOR community on TON.',
 'Art, sticker stories and a browser-local portrait maker. Explore an independent community tribute to Egor Zhgun, not his official website.': 'The official EGOR / EGORverse project website — art, Telegram gift stories, games and a world of creative experiences.',
 'Explore playful art, animated stickers and a local portrait maker. An independent community tribute, not an official artist project.': 'Explore playful art, animated stickers and a portrait maker on the official EGOR / EGORverse project website.',
 'An independent community tribute with art, animated stickers and a local portrait maker, alongside the $EGOR community token on TON.': 'The official EGOR / EGORverse project website, bringing together art, animated stickers, creative tools and $EGOR on TON.',
 "Explore EGOR's art, stickers, portrait studio and independent community. Not an official artist project or endorsement.": "Explore art, stickers, the portrait studio and community on the official EGOR / EGORverse project website.",
 'An independent community tribute to Egor Zhgun.': 'Welcome to the official EGOR / EGORverse project.',
 'A community tribute, not an official artist project': 'The official EGOR / EGORverse project',
 'EGOR World / A little different': 'EGORverse / Official project',
 'EGOR World is an independent community tribute.': 'EGOR World is the official home of EGOR / EGORverse.',
 'Artist credits describe the work — they do not imply a partnership or endorsement.': 'Explore the stories behind the art, with credits and original sources for every featured project.',
 'Independent tribute illustration:': 'EGORverse editorial illustration:',
 'Independent artwork made for this community tribute. Not a work by Egor Zhgun and not an endorsement.': 'An editorial illustration created for EGORverse, separate from Egor Zhgun’s original artworks.',
 ' They do not establish an endorsement of $EGOR.': '',
 'Visual resemblance does not confirm pack membership, authorship, permission to reproduce, or endorsement of $EGOR.': 'Original files and source information are available in the gallery manifest.',
 'INDEPENDENT ART TRIBUTE / 01': 'OFFICIAL EGORVERSE / 01',
 'No listing, payment, artist endorsement or commercial art license is promised here': 'Platform listings, payments and commercial art licenses follow their respective terms',
 '$EGOR is a community meme-token project on TON, presented as a tribute to Egor Zhgun’s creative work. It is a speculative token, not an ownership stake in his art or a claim on his intellectual property.': '$EGOR is the token of the official EGOR / EGORverse project on TON, bringing its community together around art, characters and creative experiences. Token ownership is separate from artwork ownership and intellectual-property rights.',
 'Is this Egor’s official token?': 'Is this the official EGOR project?',
 'No official endorsement or partnership has been established for this website. This is a community tribute, not Egor’s official website. The project character is shown from supplied reference artwork; authorship is not independently established here.': 'Yes — this is the official website of the EGOR / EGORverse project. Explore the project here and use the Telegram and X links on this site to reach our community channels.',
 'Independent community tribute. Not affiliated with or endorsed by Egor Zhgun. Artist names and works belong to their respective owners. $EGOR is a speculative meme token with no guaranteed value or return. Nothing on this site is financial advice.': 'The official EGOR / EGORverse project website — art, characters and community on TON. Artist names and original works remain credited to their respective creators.',
 'Meme tokens are highly speculative. Prices can be volatile, liquidity can disappear, and you can lose your entire purchase. There are no guaranteed returns. Never share your recovery phrase, and never trade using an unverified token address.': 'Check the token address, liquidity and fees before confirming a purchase. Token prices can fall and you may lose the amount spent; returns are not guaranteed. Keep your recovery phrase private.',
 'No fixed trading fee or reward rate is verified here. Check all fees in the trading interface and your wallet. Trading can result in total loss. Never share your recovery phrase.': 'Check the token address and fees before confirming. Trading can result in loss of the full amount spent. Keep your recovery phrase private.',
 'Egor Zhgun and Utya sticker references, with clear attribution limits for Resistance Dog. Independent EGOR World community notes, not an official artist page.': 'Explore Egor Zhgun, Utya and Telegram art credits on the official EGOR / EGORverse project website.',
 'Independent community notes, sources and attribution boundaries. Not an official artist page.': 'Artist stories, original sources and artwork credits from the official EGOR / EGORverse project.',
 'Independent community source notes on Egor Zhgun and sticker references. Not an official artist page or endorsement.': 'Artist stories and original sticker sources on the official EGOR / EGORverse project website.',
 'EGOR World is a community tribute inspired by Egor Zhgun’s art. This page brings together the source links behind our sticker references and explains what those links do—and do not—establish.': 'EGOR World is the official home of the EGOR / EGORverse project. Discover Egor Zhgun’s work through artist profiles, sticker projects and original sources.',
 '<strong>Not an official artist page.</strong> EGOR World and the $EGOR community token are not presented here as projects owned, approved or endorsed by Egor Zhgun. A reference to an artist or a sticker is not evidence of token involvement.': '<strong>The official EGOR / EGORverse project.</strong> This page brings together the artists, characters and creative work behind our world, with credits for each featured project.',
 'The $EGOR community’s use of a name or artwork does not establish artist affiliation, ownership or endorsement.': 'Original artwork, project-created illustrations and community contributions are credited separately.',
 'Independent community tribute ·': 'Official EGOR / EGORverse project ·',
 'Source notes, not an endorsement or rights clearance.': 'Artist stories and original sources.',
 'No artist endorsement implied.': 'Art, community and market information.',
 'Independent community project · Not an endorsement by the artist or Telegram': 'The official EGOR / EGORverse companion · Community tools on Telegram',
 'Independent community tool. The rig adapts supplied EGOR artwork; it is not an original artist-authored pose. No artist endorsement or reproduction rights are implied. Use only photos you have permission to edit and share.': 'A creative tool from the official EGOR / EGORverse project. The rig adapts supplied EGOR artwork into poses you can customize. Use photos you have permission to edit and share.',
 'Independent community composition · supplied sticker artwork · not an official endorsement': 'EGORverse / Official project · Community composition · Original sticker artwork',
 'A source-linked, independent art exhibit.': 'A source-linked art exhibit from the official EGOR / EGORverse project.',
 'An independent EGOR World exhibit, not the artist’s official website. Gifts, sticker packs and sketches are identified separately. This exhibit does not establish ownership, purchase availability or an endorsement of $EGOR.': 'The Gift Cabinet is part of the official EGOR / EGORverse project. Discover Telegram gifts, sticker packs and studio sketches with original artwork credits and links to the artist’s posts.',
 'An independent community tribute with playful art, stickers and a browser-based portrait maker. Not the official website of Egor Zhgun and not evidence of his endorsement.': 'The official EGOR / EGORverse project website, with playful art, Telegram gifts, stickers, games and a browser-based portrait maker.',
 'No guaranteed returns, artist endorsement or fixed creator reward rate is established by this website.': 'Token returns and fixed creator reward rates are not guaranteed.',
 'EGOR World community tribute artwork': 'Official EGORverse project artwork',
 'Artist credits do not imply endorsement or a commercial art license.': 'Artist credits identify the featured work; commercial reuse follows the applicable license.',
 'no collaboration or endorsement is claimed.': 'this is a fictional story from the official EGORverse project.',
 'همکاری یا تأییدی از او ادعا نمی‌شود.': 'این داستان خیالی بخشی از پروژهٔ رسمی EGORverse است.',
 ', or artist endorsement.': '.',
 ', or artist endorsement': '',
 ', recipient identity, or artist endorsement.': ', recipient identity.',
 ', future payment or artist endorsement.': ', future payment.',
 ', future payments or artist endorsement.': ', future payments.',
 ', recipient identity, future payments or artist endorsement.': ', recipient identity, future payments.',
 ', artist endorsement or commercial art license': ' or commercial art license',
 'not a complete mint registry, proof of ownership, investment advice or endorsement of EGORverse.': 'an editorial record of the featured artwork and design credits.',
}
files = [root/n for n in ['index.html','egor-zhgun.html','gift-cabinet.html','market.html','portrait-studio.html','bot/index.html','llms.txt','roadmap-notes.html','redo-room.js','release.json','data/gift-cabinet-sources.json','guaranteed-moon/index.html','guaranteed-moon/locales.js','guaranteed-moon/locales/en.json','guaranteed-moon/locales/fa.json','.work/build-gift-cabinet.py']]
changed=[]
for p in files:
    original=p.read_text(encoding='utf8');updated=original
    for old,new in replacements.items(): updated=updated.replace(old,new)
    if updated==original:continue
    rel=p.relative_to(root);dest=backup/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
    p.write_text(updated,encoding='utf8');changed.append(rel.as_posix())
p=root/'release.json';data=json.loads(p.read_text(encoding='utf8'))
data['projectIdentity']={'label':'Official EGOR / EGORverse project','copyUpdated':'2026-12-08','basis':'Project-owner confirmation','scope':'Website project identity; no new third-party certification claims'}
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
if 'release.json' not in changed:changed.append('release.json')
(backup/'changed-files.json').write_text(json.dumps(changed,indent=2),encoding='utf8')
(root/'.work/official-copy-latest.txt').write_text(str(backup),encoding='utf8')
print('Updated',len(changed),'files; backup saved in',backup.name)

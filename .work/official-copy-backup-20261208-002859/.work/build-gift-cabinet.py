"""Build the readable, no-JS exhibit from curated local editorial data."""
from pathlib import Path
from html import escape as e
import json

ROOT = Path(__file__).resolve().parent.parent
# key, slug, title, category, credit, short editorial invitation, factual note
SPECS = [
 ('PEPE','plush-pepe','Plush Pepe','gifts','Gift + 50 skins','A familiar frog, a whole new wardrobe','The channel credits the gift and 50 skins to the artist. That is a design count from the post, not a measure of supply or rarity.'),
 ('RING','signet-ring','Signet Ring','gifts','Gift + 50 skins','Small object, unmistakable presence','The artist presents the base gift alongside 50 skins. The credit belongs to this design project; no current market value is implied.'),
 ('STAR','hanging-star','Hanging Star','gifts','Skin design','One star, many ways to shine','The artist explicitly credits himself with the skins and says he did not create the base gift.'),
 ('BEAR','toy-bear','Toy Bear','gifts','Gift + skins','A little softness in a digital world','The post credits the gift and skins. It does not specify a skin count, so we leave that number open.'),
 ('HAT','top-hat','Top Hat','gifts','2 contributed skins','Two small acts of hat magic','Only two showcased skins are credited to the artist. The base gift and other skins are explicitly excluded.'),
 ('GLOBE','snow-globe','Snow Globe','gifts','5 contributed skins','A miniature world worth a closer look','Five showcased skins are credited to the artist, not the original gift or the rest of the collection.'),
 ('BOW','bow-tie','Bow Tie','gifts','Skin design','Even a bow tie can have an alter ego','The later skin showcase and the earlier rejected concepts are different records. A concept appearing in the channel is not proof that it was released.'),
 ('JACK','jack-in-the-box','Jack-in-the-Box','gifts','Contributed skin','The joy is in the unexpected','The channel identifies a skin contribution. It does not claim authorship of the base gift or the entire family.'),
 ('HEART','heart-locket','Heart Locket','gifts','Contributed skin','A tiny keepsake with a playful side','The post identifies a Heart Locket skin. It does not name an official model or claim the whole collection.'),
 ('LOWRIDER','low-rider','Snoop Dogg Low Rider','gifts','Gift + 7 skins','A little more character per mile','The post credits the gift and seven skins. It does not list the seven model names, so none are invented here.'),
 ('PUDGY','pudgy-baby-shark','Pudgy Penguins × Baby Shark','collaborations','2 sticker packs','A meeting of very different aquatic worlds','This is a Sticker Store collaboration. The availability described in March 2025 is historical, not a live stock check.'),
 ('LAMBO','lamborghini','Lamborghini × Goodies','collaborations','Mascot + stickers','A different kind of character on the road','The channel describes an official mascot and stickers and names @berryonthecake, @tusateam and @pototsky as collaborators. This is not a partnership with EGORverse.'),
 ('YODA','baby-yoda','Baby Yoda','collaborations','5 additional stickers','A favorite character gets another chapter','The artist links the Baby Yoda pack, then describes five additional stickers made for Goodies. This is sticker work, not a claim that the pack is an NFT gift.'),
 ('UTYA','utya','Utya & the updates','studio','Telegram sticker work','The duck that keeps showing up','The channel identifies its author as Utya’s creator and describes new update stickers. It does not provide independently verified usage rankings.'),
 ('METEOR','meteor','A meteor, some geese & a duck','studio','Behind the scenes','Sometimes the sky writes the brief','A July 2026 retrospective connects the May 2024 message-effects illustration to meteor footage over Portugal. The story’s event date and publication date are different.'),
 ('STARS','stars','Two ideas for Telegram Stars','studio','Selected + unused concepts','Every finished idea has a road not taken','The Scrooge concept was selected for the June 2024 Stars introduction. The artist describes the Breaking Bad concept as an idea he hoped to use later.'),
 ('SPOILER','spoiler','The spoiler that almost was','studio','Early concept','A small glimpse before the final reveal','The spider concept was an early idea for the December 2021 spoiler effect. The artist says a more direct approach was chosen.'),
 ('STUDIO','studio','Beyond the sticker pack','studio','Illustration + avatars','The little details that give a platform a face','The channel shows a Telegram Security Overview illustration and avatars for Telegram Contests and Telegram Public Testing. These are illustration credits, not NFT claims.'),
]
source=json.loads((ROOT/'data/gift-cabinet-sources.json').read_text(encoding='utf8'))
by_id={r['id'].removeprefix('ZHGUNFT-'):r for r in source}
EDITORIAL = {
 'PEPE': 'A familiar frog becomes a little object full of expression. The Plush Pepe showcase is a good place to notice what a skin can change: the same character can carry a very different mood. In his 18 March 2025 post, the artist presents the gift together with 50 skins.',
 'RING': 'A compact shape leaves plenty of room for personality. Signet Ring takes the idea of a wearable emblem into Telegram’s gift world. The artist’s 18 March 2025 showcase credits the original gift and 50 skins.',
 'STAR': 'Start with a familiar shape, then look at what a new surface can do. Hanging Star is a useful example of the difference between inventing an object and giving it new visual identities. The artist’s 18 March 2025 post credits him with the skins, while explicitly separating the original gift from his work.',
 'BEAR': 'A toy bear brings a familiar, comforting shape into a digital collection. Its charm is in how much personality a small character can hold. The 18 March 2025 post presents Toy Bear as both gift design and skin work, without giving a numerical count.',
 'HAT': 'Not every contribution is a whole collection. Sometimes it is two carefully chosen variations. In his 18 March 2025 post, the artist identifies exactly two Top Hat skins as his work. Open the related post to see those two Telegram emoji artworks in their original setting.',
 'GLOBE': 'A snow globe is already a tiny world inside an object. Here, the contribution is five variations on that idea. The artist’s 18 March 2025 post is unusually clear about the boundary: these five skins are his, while the base gift and the other skins are not.',
 'BOW': 'A finished collection rarely tells the whole design story. The channel’s Bow Tie posts let you see both sides: a later showcase of skins on 29 May 2025 and earlier concepts that were not going to be released. The discarded ideas make this a little window into the creative process.',
 'JACK': 'A familiar toy built around a surprise becomes a small canvas for another idea. The 9 April 2025 post presents a Jack-in-the-Box skin. This is a focused contribution to the object’s visual identity, rather than a claim to the entire gift family.',
 'HEART': 'A keepsake shape meets a playful visual variation. On 29 May 2025, the artist posted a Heart Locket skin with frog-themed emoji in the caption. The post leaves the official model name unstated, so the original artwork is the best place to take a closer look.',
 'LOWRIDER': 'Even at gift size, a car can have a lot of attitude. The channel’s Snoop Dogg Low Rider showcase brings that character into a small digital object. The 9 July 2025 post credits the gift and seven skins; the preview is only a glimpse of the full presentation.',
 'PUDGY': 'Two very different aquatic characters meet in the sticker world. On 26 March 2025, the artist described a collaboration with Pudgy Penguins and Baby Shark that produced two packs in Sticker Store. The post also captures that moment’s release excitement, with one pack reported to have sold out quickly.',
 'LAMBO': 'A brand can become a character, too. The 24 October 2025 post presents a Lamborghini × Goodies project as an official mascot and sticker set. It also names @berryonthecake, @tusateam and @pototsky alongside the work — a reminder that some visual worlds are built together.',
 'YODA': 'Favorite characters can keep finding new expressions. After linking the Baby Yoda sticker pack on 26 August 2026, the artist described it as one of his favorites and said he had made five more stickers for Goodies. Follow the two posts to see the pack and the next chapter.',
 'UTYA': 'Some characters become a familiar way to introduce something new. The channel biography identifies its author as the creator of Utya, Telegram’s duck. In a 27 July 2026 post, he shares update stickers and describes a new one arriving with each Telegram update.',
 'METEOR': 'The brief came from the sky. In a 27 July 2026 retrospective, the artist recalls a meteor over Portugal and a flock of geese caught in the footage. That moment felt right for illustrating Telegram’s message-effects update in May 2024 — an everyday observation becoming a visual idea.',
 'STARS': 'Two sketches, two very different directions. Looking back at Telegram Stars’ June 2024 introduction, the artist shares a Scrooge concept and a Breaking Bad concept. The Scrooge idea was selected. In the July 2026 post, he hopes the other idea might find its occasion later.',
 'SPOILER': 'Even an idea about hiding things has a behind-the-scenes story. An August 2026 post shares an early spider concept for Telegram’s December 2021 spoiler effect. The artist says a more straightforward version was ultimately chosen. A useful reminder that sketches are questions, not promises.',
 'STUDIO': 'A visual world is made from more than its headline characters. The channel also presents an illustration for Telegram’s Security Overview and avatars for Telegram Contests and Telegram Public Testing, in posts from August 2026. These are the smaller surfaces that help give a platform its identity.',
}
rows=[]
for key,slug,title,category,credit,deck,note in SPECS:
    row=by_id[key]
    image=f'assets/gift-cabinet/{slug}.jpg'
    if slug=='utya': image='assets/utya/hello.webp'
    if not (ROOT/image).exists(): image=''
    video=f'assets/gift-cabinet/{slug}.mp4'
    if not (ROOT/video).exists():video=''
    rows.append(dict(slug=slug,title=title,category=category,credit=credit,deck=deck,note=note,
                     answer=EDITORIAL[key],sources=row['sources'],image=image,video=video))
(ROOT/'data/gift-cabinet.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def art(r):
    if r['image']:
        alt='Utya reference illustration' if r['slug']=='utya' else f"Channel preview for {r['title']}"
        return f'<img src="{r["image"]}" alt="{e(alt)}" loading="lazy" decoding="async" width="480" height="320">'
    title='TWO<br>OF A KIND' if r['slug']=='top-hat' else 'THE<br>STUDIO'
    return f'<div class="gc-typographic-art"><strong aria-hidden="true">{title}</strong><small>Open the original artwork ↗</small></div>'

cards=[]
for i,r in enumerate(rows,1):
    group={'gifts':'Telegram gift','collaborations':'Collaboration','studio':'Studio story'}[r['category']]
    links=''.join(f'<a href="{url}" target="_blank" rel="noopener noreferrer">{"Original post" if n==0 else "Related post"} #{url.rsplit("/",1)[-1]} ↗<span class="gc-sr"> (new tab)</span></a>' for n,url in enumerate(r['sources']))
    cards.append(f'''<article class="gc-card" id="{r['slug']}" data-category="{r['category']}" data-video="{r['video']}">
<div class="gc-card-art">{art(r)}<span class="gc-card-number">{i:02}</span><span class="gc-card-type">{group}</span></div>
<div class="gc-card-copy"><h3>{e(r['title'])}</h3><p class="gc-card-deck">{e(r['deck'])}</p><div class="gc-card-credit"><span>{e(r['credit'])}</span><span class="gc-seen" hidden>Explored ✓</span></div>
<details class="gc-details"><summary aria-label="Explore {e(r['title'])}">Explore the story</summary><div class="gc-detail-body"><p>{e(r['answer'])}</p><p class="gc-credit-note">{e(r['note'])}</p><div class="gc-source-links">{links}</div></div></details></div></article>''')

page='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f1e7">
<title>The Gift Cabinet — Egor Zhgun’s Telegram Art | EGOR World</title>
<meta name="description" content="Explore Plush Pepe, Low Rider and the stories behind Egor Zhgun’s Telegram gift designs, skins and stickers. A source-linked, independent art exhibit.">
<link rel="canonical" href="https://www.egorverse.xyz/gift-cabinet.html"><meta property="og:title" content="Small gifts, big personalities — The Gift Cabinet"><meta property="og:description" content="18 stops through Telegram gift art, collaborations and the ideas behind them"><meta property="og:type" content="website"><meta property="og:image" content="https://www.egorverse.xyz/assets/gift-cabinet/plush-pepe.jpg">
<link rel="icon" href="favicon.ico"><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="gift-cabinet.css"><script defer src="gift-cabinet.js"></script><script defer src="asset-cache.js"></script>
<style>.gc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}html{scroll-behavior:smooth}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}</style></head>
<body class="gc gc-page"><a class="gc-skip" href="#collection">Skip to the collection</a>
<header class="gc-header"><div class="gc-shell gc-header-inner"><a class="gc-brand" href="index.html" aria-label="EGOR World home"><b>EGOR</b><span>The Gift Cabinet</span></a><nav aria-label="Exhibit navigation"><a href="#collection">The collection</a><a href="index.html">Back to the world ↗</a></nav></div></header>
<main><section class="gc-hero gc-shell" aria-labelledby="cabinet-title"><div class="gc-hero-top"><p class="gc-kicker">An EGOR World exhibition / Vol 01</p><span class="gc-pill">Art with a little personality</span></div>
<h1 class="gc-display" id="cabinet-title">Small gifts<br><span>Big personalities</span></h1>
<div class="gc-hero-bottom"><p>A frog, a ring, a star, a low rider<br>Step inside Egor Zhgun’s world of Telegram gift art — and meet the ideas behind the objects</p><a class="gc-button" href="#collection">Open the cabinet <span aria-hidden="true">↓</span></a></div>
<div class="gc-feature"><div class="gc-feature-art"><img src="assets/gift-cabinet/plush-pepe.jpg" alt="Golden Plush Pepe preview from the artist’s channel" width="640" height="426" fetchpriority="high"><span class="gc-feature-label">IN THE SPOTLIGHT / 01</span></div><div class="gc-feature-copy"><p class="gc-kicker">A familiar face, reimagined</p><h2 class="gc-display">Plush Pepe</h2><p>One expressive little frog. Fifty skins credited in the artist’s post. A playful starting point for a cabinet full of character.</p><div class="gc-actions"><a class="gc-button gc-button-light" href="#plush-pepe" data-open-gift="plush-pepe">Meet Plush Pepe <span aria-hidden="true">↗</span></a><a class="gc-link" href="https://t.me/zhgunft/41" target="_blank" rel="noopener noreferrer">Artist’s post ↗<span class="gc-sr"> (new tab)</span></a></div><div class="gc-feature-foot">GIFT + 50 SKINS / POSTED 18 MAR 2025</div></div></div>
<div class="gc-ribbon"><div><b>10</b> gift families <span>to get to know</span></div><div><b>03</b> collaborations <span>beyond the cabinet</span></div><div><b>05</b> studio stories <span>behind the finished work</span></div></div></section>
<section class="gc-collection gc-shell" id="collection" aria-labelledby="collection-title"><div class="gc-section-heading"><div><p class="gc-kicker">Take your curiosity for a walk</p><h2 class="gc-display" id="collection-title">Find your kind of curious</h2></div><p>Every object has a story<br>Every credit leads back to its source</p></div>
<div class="gc-tools" hidden data-enhancement><div class="gc-filters" role="group" aria-label="Filter the collection"><button class="gc-filter" data-filter="all" aria-pressed="true">All 18</button><button class="gc-filter" data-filter="gifts" aria-pressed="false">Gifts 10</button><button class="gc-filter" data-filter="collaborations" aria-pressed="false">Collaborations 3</button><button class="gc-filter" data-filter="studio" aria-pressed="false">Studio stories 5</button></div><label class="gc-search">Find an object<input type="search" id="gc-search" placeholder="Pepe, Low Rider, Stars…" autocomplete="off"></label></div>
<div class="gc-results-line" hidden data-enhancement><span id="gc-results" role="status" aria-live="polite">18 things to discover</span><span id="gc-progress">0 of 18 explored</span></div>
<div class="gc-grid">'''+'\n'.join(cards)+'''</div><div class="gc-empty" hidden><h3>No objects on this shelf</h3><p>Try a different word or explore the whole cabinet</p><button class="gc-button" id="gc-reset">Show everything</button></div>
<p class="gc-note">An editorial selection from the artist’s public channel, reviewed 30 November 2026. Skin counts describe the cited design posts, not mint supply or market value. Art previews belong to their respective creators.</p></section>
<aside class="gc-notebook gc-shell" aria-labelledby="notebook-title"><div><p class="gc-kicker">A little field guide</p><h2 class="gc-display" id="notebook-title">Look closer<br>There’s more to it</h2><p>The finished object is only part of the story. Sometimes Egor designed the gift itself. Sometimes he added a few skins. Sometimes the most interesting idea never made the cut.</p><div class="gc-actions" style="margin-top:24px"><button class="gc-button" id="gc-surprise" hidden data-enhancement>Surprise me <span aria-hidden="true">↗</span></button><button class="gc-filter" id="gc-motion" aria-pressed="false" hidden data-enhancement>Motion on</button></div></div><ol><li><b>The gift</b>The original object a collection is built around</li><li><b>The skin</b>A visual variation — a contribution can be one skin, several, or the whole set</li><li><b>The concept</b>A glimpse into the process, even when the design wasn’t released</li><li><b>The source</b>The artist’s own post, one click away from every story</li></ol></aside></main>
<footer class="gc-footer"><div class="gc-shell gc-footer-inner"><p>An independent EGOR World exhibit, not the artist’s official website. Gifts, sticker packs and sketches are identified separately. This exhibit does not establish ownership, purchase availability or an endorsement of $EGOR.</p><a class="gc-link" href="https://t.me/zhgunft" target="_blank" rel="noopener noreferrer">Visit the artist’s channel ↗<span class="gc-sr"> (new tab)</span></a></div></footer>
<dialog class="gc-dialog" id="gc-dialog" aria-labelledby="gc-dialog-title"><div class="gc-dialog-top"><p>The Gift Cabinet / A closer look</p><button class="gc-close" autofocus>Close ×</button></div><div class="gc-dialog-layout"><div class="gc-dialog-visual"></div><div class="gc-dialog-copy"><p class="gc-dialog-position"></p><h2 id="gc-dialog-title"></h2><div id="gc-dialog-body"></div><div class="gc-dialog-nav"><button id="gc-previous">← Previous</button><button id="gc-next">Next story →</button></div></div></div></dialog>
</body></html>'''
(ROOT/'gift-cabinet.html').write_text(page,encoding='utf8')
print(f'Built exhibit: {len(rows)} cards')

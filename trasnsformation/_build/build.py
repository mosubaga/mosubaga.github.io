#!/usr/bin/env python3
"""Migrate the WordPress draft (REST export in wp/pages.json) into a static HTML/CSS/JS site."""
import html, json, os, re, sys
from bs4 import BeautifulSoup, NavigableString, Tag

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from pages import PAGES, SECTIONS
from meta import M as META
import exdata
from extras import DIAGRAMS, CODE, HOME_HTML, EXTRA_HTML, BIB_EXTRA, ABOUT_TECH, CONTENT_FIXES

OUT = os.path.dirname(HERE)  # the site root (parent of _build/)
WP = os.path.join(HERE, 'wp', 'pages.json')
SITE = 'Mathematical Transform Methods'
TAGLINE = 'Theory, Proofs, Applications, and Problem Solving'

PAGE = {p[0]: dict(key=p[0], title=p[1], nav=p[2], desc=p[3], icon=p[4]) for p in PAGES}
ORDER = [p[0] for p in PAGES if p[0] != 'search']
SECTION_KEYS = [s[0] for s in SECTIONS]

def section_of(key):
    top = key.split('/')[0]
    return top if top in SECTION_KEYS else None

def children(sec):
    return [k for k in ORDER if k.startswith(sec + '/')]

def rel(frm, to):
    """Relative URL from page `frm` (a directory) to page `to`."""
    depth = 0 if frm == '' else frm.count('/') + 1
    up = '../' * depth
    return (up + to + '/') if to else (up or './')

def root_prefix(frm):
    depth = 0 if frm == '' else frm.count('/') + 1
    return '../' * depth or './'

# ---------------------------------------------------------------- WordPress content
wp = json.load(open(WP))
byid = {p['id']: p for p in wp}
CONTENT = {}
for p in wp:
    par = byid[p['parent']]['slug'] + '/' if p['parent'] else ''
    key = par + p['slug']
    if key == 'home':
        key = ''
    CONTENT[key] = p['content']['rendered']

# exercise anchor remapping (old WordPress anchors -> new stable ids)
EXMAP = {}
for group in (exdata.FOURIER, exdata.LAPLACE, exdata.ZT, exdata.MIXED):
    for e in group:
        if e.get('src'):
            EXMAP[e['src']] = e['id']

WP_RE = re.compile(r'^http://localhost/wordpress/(?:index\.php/)?(.*)$')

def fix_link(href, frm):
    m = WP_RE.match(href or '')
    if not m:
        return href
    rest = m.group(1)
    path, _, frag = rest.partition('#')
    path = path.strip('/')
    if path == 'home':
        path = ''
    if path not in PAGE:
        print('  !! unknown internal link', href, 'on', frm or 'home')
    frag = EXMAP.get(frag, frag)
    return rel(frm, path) + ('#' + frag if frag else '')

BOX = {
    'is-definition': ('definition', 'fa-book'), 'is-theorem': ('theorem', 'fa-landmark'),
    'is-proof': ('proof', 'fa-feather-pointed'), 'is-example': ('example', 'fa-flask'),
    'is-heads-up': ('heads-up', 'fa-triangle-exclamation'), 'is-intuition': ('intuition', 'fa-lightbulb'),
    'is-advanced': ('advanced', 'fa-graduation-cap'), 'is-try': ('try', 'fa-pencil'),
}
EMOJI = {'📋': 'fa-table', '✍️': 'fa-font', '📖': 'fa-spell-check', '📚': 'fa-book',
         '🌱': 'fa-seedling', '⚙️': 'fa-gears', '🎛️': 'fa-sliders', '🧮': 'fa-square-root-variable'}

def icon(name, extra=''):
    return f'<i class="fa-solid {name}{(" " + extra) if extra else ""}" aria-hidden="true"></i>'

MATH_RE = re.compile(r'\\\((.*?)\\\)|\\\[(.*?)\\\]', re.S)

def esc_math(s):
    """Escape < and > inside \\( … \\) and \\[ … \\] so the HTML parser never sees them as tags."""
    return MATH_RE.sub(lambda m: m.group(0).replace('<', '&lt;').replace('>', '&gt;'), s)

def frag(s):
    return BeautifulSoup(esc_math(s), 'html.parser')

def reveal(summary_html, body_nodes, kind='solution', id_=None, soup=None):
    det = soup.new_tag('details')
    det['class'] = ['reveal', 'reveal--' + kind]
    if id_:
        det['id'] = id_
    ic = 'fa-lightbulb' if kind == 'hint' else 'fa-key' if kind == 'solution' else 'fa-circle-check'
    summ = frag(f'<summary>{icon(ic)} {summary_html}</summary>')
    det.append(summ)
    body = soup.new_tag('div')
    body['class'] = ['reveal-body']
    for n in body_nodes:
        body.append(n)
    det.append(body)
    return det

def clean_wp(soup, key):
    # links
    for a in soup.find_all('a', href=True):
        a['href'] = fix_link(a['href'], key)
    # callout boxes
    for div in soup.find_all('div', class_='tmm-callout'):
        cls = div.get('class', [])
        kind = next((BOX[c] for c in cls if c in BOX), ('intuition', 'fa-lightbulb'))
        label = div.find('p', class_='tmm-callout-label')
        div['class'] = ['box', 'box--' + kind[0]]
        if label:
            # titles mangled into <ol><li> by the Markdown importer
            for ol in label.find_all('ol'):
                li = ol.find('li')
                ol.replace_with(NavigableString(li.get_text() if li else ''))
            label['class'] = ['box-label']
            label.insert(0, frag(icon(kind[1]) + ' '))
    # scribble taglines -> lede
    for div in soup.find_all('div', class_='tmm-scribble'):
        p = div.find('p')
        new = soup.new_tag('p')
        new['class'] = ['lede']
        for c in list(p.contents):
            new.append(c)
        div.replace_with(new)
    # cards
    for div in soup.find_all('div', class_='tmm-cards'):
        div['class'] = ['card-grid']
    for div in soup.find_all('div', class_='tmm-card'):
        div['class'] = ['tcard']
    # details -> reveal
    for det in soup.find_all('details'):
        if 'reveal' in (det.get('class') or []):
            continue
        summ = det.find('summary')
        stext = summ.decode_contents() if summ else 'Show answer'
        if summ:
            summ.extract()
        nodes = list(det.contents)
        kind = 'solution' if 'solution' in stext.lower() else 'answer'
        new = reveal(stext, [n.extract() for n in nodes], kind, det.get('id'), soup)
        det.replace_with(new)
    # tables
    for fig in soup.find_all('figure', class_='wp-block-table'):
        wrap = soup.new_tag('div')
        wrap['class'] = ['table-wrap']
        wrap['tabindex'] = '0'
        wrap['role'] = 'region'
        prev = fig.find_previous(['h2', 'h3'])
        wrap['aria-label'] = 'Table: ' + (prev.get_text(' ', strip=True) if prev else PAGE[key]['title'])
        for c in list(fig.contents):
            wrap.append(c)
        fig.replace_with(wrap)
    # inline svg figure from WP: drop inline styles, keep semantics
    for fig in soup.find_all('figure', class_='tmm-figure'):
        fig['class'] = ['svg-figure']
        fig['style'] = 'margin:1.5em auto;max-width:360px'
    # emojis in headings
    for h in soup.find_all(['h2', 'h3']):
        for s in list(h.find_all(string=True)):
            t = str(s)
            for e, ic in EMOJI.items():
                if e in t:
                    t = t.replace(e + ' ', '').replace(e, '')
                    s.replace_with(t)
                    h.insert(0, frag(icon(ic) + ' '))
                    break
    # strip WordPress classes
    for tag in soup.find_all(True):
        cls = tag.get('class')
        if cls:
            keep = [c for c in cls if not (c.startswith('wp-') or c.startswith('is-layout') or c == 'tmm-display')]
            if 'tmm-display' in cls:
                keep.append('display')
            if keep:
                tag['class'] = keep
            else:
                del tag['class']
    # stray emoji in body text
    for s in list(soup.find_all(string=re.compile('👋'))):
        s.replace_with(str(s).replace(' 👋', '').replace('👋', ''))
    return soup

# ---------------------------------------------------------------- diagrams & code
def diagram_html(d):
    name, label, caption = d['name'], d['alt'], d['caption']
    return (f'<figure class="diagram" id="fig-{name}">'
            f'<div class="diagram-canvas" data-diagram="{name}" role="img" aria-label="{html.escape(label)}"></div>'
            f'<div class="diagram-controls" aria-label="Diagram controls"></div>'
            f'<noscript><p>Interactive diagram (requires JavaScript). Description: {html.escape(label)}</p></noscript>'
            f'<figcaption><strong>{icon("fa-chart-area")} {d["title"]}.</strong> {caption}</figcaption></figure>')

def code_html(c):
    src = open(os.path.join(HERE, 'code', c['file'])).read().rstrip()
    out = c.get('output', '').rstrip()
    h = (f'<section class="code-sample" aria-label="Python example: {html.escape(c["title"])}">'
         f'<h3 id="code-{c["file"][:-3].replace("_", "-")}"><i class="fa-brands fa-python" aria-hidden="true"></i> Python: {c["title"]}</h3>'
         f'{c["intro"]}'
         f'<div class="code-block"><div class="code-head">{icon("fa-code")} {c["file"]}'
         f'<button type="button" class="copy-btn" hidden>Copy</button></div>'
         f'<pre><code class="language-python">{html.escape(src)}</code></pre></div>')
    if out:
        h += (f'<p><strong>Expected output</strong> (verified with NumPy/SciPy/SymPy; plotting lines open a window):</p>'
              f'<div class="code-block"><div class="code-head">{icon("fa-terminal")} output</div>'
              f'<pre><code class="language-plaintext">{html.escape(out)}</code></pre></div>')
    h += f'{c.get("after", "")}</section>'
    return h

def insert_after_heading(soup, hid, html_str, key):
    if hid is None:
        soup.append(frag(html_str))
        return
    if hid.startswith('^'):  # at the very top
        first = next((c for c in soup.contents if isinstance(c, Tag)), None)
        if first is not None:
            first.insert_after(frag(html_str)) if hid == '^after-first' else first.insert_before(frag(html_str))
        else:
            soup.append(frag(html_str))
        return
    before = hid.startswith('<')
    hid = hid.lstrip('<')
    h = soup.find(id=hid)
    if h is None:
        raise SystemExit(f'heading #{hid} not found on {key}')
    if before:
        h.insert_before(frag(html_str))
        return
    # place after the first paragraph that follows the heading (or right after the heading)
    nxt = h.find_next_sibling()
    target = nxt if (nxt is not None and nxt.name not in ('h2', 'h3', 'h4')) else h
    target.insert_after(frag(html_str))

# ---------------------------------------------------------------- exercises
LEVEL = {'intro': ('Introductory', 'fa-signal', 'badge--intro'),
         'intermediate': ('Intermediate', 'fa-signal', 'badge--intermediate'),
         'advanced': ('Advanced', 'fa-signal', 'badge--advanced')}

def parse_wp_exercises(key):
    soup = frag(CONTENT[key])
    found = {}
    for div in soup.find_all('div', class_='tmm-callout'):
        if not div.get('id'):
            continue
        label = div.find('p', class_='tmm-callout-label')
        title = re.sub(r'\s+', ' ', label.get_text(' ', strip=True))
        title = re.sub(r'^Try it\s*·\s*', '', title)
        title = re.sub(r'^M\d+\.\s*', '', title).replace('★', '').strip()
        label.extract()
        body = div.decode_contents()
        det = div.find_next_sibling('details')
        det.find('summary').extract()
        found[div['id']] = dict(title=title, body=body, sol=det.decode_contents())
    intro = soup.find('p')
    return found, intro.decode_contents() if intro else ''

def exercise_html(e, key, wpex):
    if e.get('src'):
        src = wpex[e['src']]
        title, body, sol = src['title'], src['body'], src['sol']
        for a, b in e.get('fix', []):
            body = body.replace(a, b)
    else:
        title, body, sol = e['title'], e['body'], e['sol']
    lv = LEVEL[e['level']]
    pre = ', '.join(f'<a href="{rel(key, k)}">{PAGE[k]["title"]}</a>' for k in e['pre'])
    eid = e['id']
    return f'''<article class="exercise" id="{eid}" aria-labelledby="{eid}-title">
<header><span class="ex-id">{eid}</span><h3 id="{eid}-title">{title}</h3>
<span class="badge {lv[2]}">{icon(lv[1])} {lv[0]}</span><span class="badge badge--kind">{e['kind']}</span></header>
<p class="ex-prereq">{icon('fa-link')}Prerequisites: {pre}</p>
{body}
<details class="reveal reveal--hint" id="{eid}-hint"><summary>{icon('fa-lightbulb')} <span class="when-closed">Show hint</span><span class="when-open">Hide hint</span></summary><div class="reveal-body"><p>{e['hint']}</p></div></details>
<details class="reveal reveal--solution" id="{eid}-solution"><summary>{icon('fa-key')} <span class="when-closed">Show full solution</span><span class="when-open">Hide solution</span></summary><div class="reveal-body">{sol}</div></details>
</article>'''

EXPAGES = {'fourier/exercises': exdata.FOURIER, 'laplace/exercises': exdata.LAPLACE,
           'z-transform/exercises': exdata.ZT, 'exercises/mixed-problems': exdata.MIXED}
EXINDEX = {}  # key -> list of (id, title, level)

def build_exercise_page(key):
    wpex, intro = parse_wp_exercises(key)
    soup_intro = clean_wp(frag(f'<p>{intro}</p>'), key)
    intro = str(soup_intro).replace('Problems marked ★ are harder. ', '').replace(' ★ marks harder problems.', '') \
        .replace('★ marks harder problems. ', '').replace(' ★ marks harder ones.', '')
    group = EXPAGES[key]
    parts = [intro,
             f'<p>Each problem has a stable identifier, a difficulty label and its prerequisites. Hints and complete solutions are in '
             f'collapsible blocks that work without JavaScript. See the <a href="{rel(key, "exercises/solutions")}">solutions index</a> '
             f'for direct links.</p>']
    EXINDEX[key] = []
    grouped = key != 'exercises/mixed-problems'
    cur = None
    for e in group:
        if grouped and e['level'] != cur:
            cur = e['level']
            parts.append(f'<h2 id="{cur}">{LEVEL[cur][0]} problems</h2>')
        parts.append(exercise_html(e, key, wpex))
        title = e.get('title') or wpex[e['src']]['title']
        EXINDEX[key].append((e['id'], title, e['level']))
    if key != 'exercises/mixed-problems':
        parts.append(f'<p>More practice: <a href="{rel(key, "exercises/mixed-problems")}">mixed problems</a> across all three transforms.</p>')
    soup = clean_wp(frag('\n'.join(parts)), key)
    return soup

def build_solutions_page(key):
    parts = ['<p>Every exercise on the site, grouped by problem set. The first link opens the problem; the key icon jumps straight to '
             'its worked solution (the solution block opens automatically). Try first, peek second.</p>']
    names = {'fourier/exercises': 'Fourier', 'laplace/exercises': 'Laplace', 'z-transform/exercises': 'Z-transform',
             'exercises/mixed-problems': 'Mixed problems'}
    for k, nm in names.items():
        parts.append(f'<h2 id="{nm.lower().replace(" ", "-")}">{nm}</h2>')
        parts.append(f'<div class="table-wrap" tabindex="0" role="region" aria-label="{nm} solutions"><table><thead><tr><th>ID</th><th>Problem</th><th>Level</th><th>Solution</th></tr></thead><tbody>')
        for eid, title, lv in EXINDEX[k]:
            u = rel(key, k)
            parts.append(f'<tr><td><strong>{eid}</strong></td><td><a href="{u}#{eid}">{title}</a></td><td>{LEVEL[lv][0]}</td>'
                         f'<td><a href="{u}#{eid}-solution">{icon("fa-key")} Solution<span class="visually-hidden"> to {eid}</span></a></td></tr>')
        parts.append('</tbody></table></div>')
    # quick-practice boxes in lessons (kept from the original index)
    old = frag(CONTENT[key])
    qp = old.find(id='quick-practice-on-lesson-pages')
    if qp:
        sub = [str(qp)]
        for sib in qp.find_next_siblings():
            sub.append(str(sib))
        parts.append(str(clean_wp(frag(''.join(sub)), key)))
    return frag('\n'.join(parts))

def build_exercises_parent(key):
    counts = {k: {lv: sum(1 for e in g if e['level'] == lv) for lv in LEVEL} for k, g in EXPAGES.items()}
    rows = ''
    what = {'fourier/exercises': 'series, transforms, properties, sampling, uncertainty',
            'laplace/exercises': 'transforms, inversion, ODEs, value theorems, circuits',
            'z-transform/exercises': 'ROCs, inversion, difference equations, filters',
            'exercises/mixed-problems': 'choosing and combining transforms'}
    ids = {'fourier/exercises': 'FT-01 – FT-12', 'laplace/exercises': 'LT-01 – LT-12',
           'z-transform/exercises': 'ZT-01 – ZT-12', 'exercises/mixed-problems': 'MIX-01 – MIX-12'}
    total = 0
    for k, c in counts.items():
        n = sum(c.values()); total += n
        rows += (f'<tr><td><a href="{rel(key, k)}">{PAGE[k]["title"]}</a></td><td>{ids[k]}</td><td>{what[k]}</td>'
                 f'<td>{c["intro"]}</td><td>{c["intermediate"]}</td><td>{c["advanced"]}</td><td><strong>{n}</strong></td></tr>')
    return frag(f'''<p class="lede">Reading proofs is good. Doing problems is how it actually sticks.</p>
<p>The site has <strong>{total} original exercises</strong> with hints and complete step-by-step solutions, plus short “quick practice” boxes at the end of most lessons. The honest way to use them: try for at least ten minutes, open the hint if you are stuck, and only then read the solution.</p>
<h2 id="problem-sets-by-section">Problem sets</h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="Problem sets"><table><thead><tr><th>Set</th><th>IDs</th><th>What it practises</th><th>Intro</th><th>Inter&shy;mediate</th><th>Advanced</th><th>Total</th></tr></thead><tbody>{rows}</tbody></table></div>
<p>The problems mix four kinds of work: <strong>computational</strong> (find a transform or a solution), <strong>conceptual</strong> (explain or choose), <strong>proof-based</strong> (establish a result under stated hypotheses) and <strong>application</strong> problems (circuits, filters, heat flow, sampling, finance).</p>
<h2 id="difficulty-key">Difficulty key</h2>
<ul class="difficulty-key">
<li><span class="badge badge--intro">{icon('fa-signal')} Introductory</span> a direct application of one idea from a lesson</li>
<li><span class="badge badge--intermediate">{icon('fa-signal')} Intermediate</span> combines several ideas or needs a careful computation</li>
<li><span class="badge badge--advanced">{icon('fa-signal')} Advanced</span> a proof, a subtle hypothesis, or material from the advanced pages</li></ul>
<h2 id="solutions-index">Solutions index</h2>
<p>The <a href="{rel(key, 'exercises/solutions')}">solutions index</a> links straight to every problem and to its solution.</p>
<div class="box box--heads-up"><p class="box-label">{icon('fa-triangle-exclamation')} <strong>Heads up</strong> · About checking answers</p>
<p>Every solution ends with a <strong>check</strong> — substituting back, an initial or final value, a symmetry, a limiting case or a numerical value. Get in the habit of doing those yourself: they catch far more mistakes than re-reading does.</p></div>''')

# ---------------------------------------------------------------- lesson scaffolding
def guide_html(key):
    m = META[key]
    pre = ''.join(f'<li><a href="{rel(key, k)}">{PAGE[k]["title"]}</a></li>' for k in m['pre']) or \
        '<li>Single-variable calculus and basic algebra of complex numbers</li>'
    obj = ''.join(f'<li>{o}</li>' for o in m['obj'])
    return (f'<section class="lesson-guide" aria-label="Lesson overview">'
            f'<p class="motivating"><strong>Motivating question.</strong> {m["q"]}</p>'
            f'<div><h2>{icon("fa-bullseye")} Learning objectives</h2><ul>{obj}</ul></div>'
            f'<div><h2>{icon("fa-route")} Prerequisites</h2><ul>{pre}</ul></div></section>')

def wrap_html(key):
    m = META[key]
    mist = ''.join(f'<li>{x}</li>' for x in m['mist'])
    summ = ''.join(f'<li>{x}</li>' for x in m['summ'])
    rel_links = list(m['rel'])
    if m.get('practice') and m['practice'] not in rel_links:
        rel_links.append(m['practice'])
    links = ''.join(f'<li><a href="{rel(key, k)}">{icon(PAGE[k]["icon"])} {PAGE[k]["title"]}</a></li>' for k in rel_links)
    return (f'<section class="lesson-wrap"><h2 id="common-mistakes">{icon("fa-triangle-exclamation")} Common mistakes</h2><ul>{mist}</ul>'
            f'<h2 id="summary">{icon("fa-list-check")} Summary</h2><ul>{summ}</ul>'
            f'<h2 id="related">{icon("fa-link")} Related lessons and practice</h2><ul class="related-grid">{links}</ul></section>')

# ---------------------------------------------------------------- page template
MAIN_NAV = ['', 'foundations', 'fourier', 'laplace', 'z-transform', 'connections', 'reference', 'exercises']

def nav_html(key):
    sec = section_of(key)
    items = []
    for k in MAIN_NAV:
        label = 'Home' if k == '' else dict((s[0], s[1]) for s in SECTIONS)[k]
        cur = ' aria-current="page"' if k == key else ''
        is_sec = ' is-section' if (k and sec == k and k != key) else ''
        if k == '':
            items.append(f'<li><div class="nav-item"><a href="{rel(key, k)}"{cur}>{icon("fa-house")} <span>Home</span></a></div></li>')
            continue
        subs = ''.join(f'<li><a href="{rel(key, c)}"{" aria-current=\"page\"" if c == key else ""}>{PAGE[c]["nav"]}</a></li>'
                       for c in [k] + children(k))
        items.append(f'<li><div class="nav-item{is_sec}"><a href="{rel(key, k)}"{cur}>{label}</a>'
                     f'<button class="submenu-toggle" type="button" aria-expanded="false" aria-controls="sub-{k}">'
                     f'{icon("fa-chevron-down")}<span class="visually-hidden">{label} pages</span></button></div>'
                     f'<ul class="submenu" id="sub-{k}">{subs}</ul></li>')
    root = root_prefix(key)
    return f'''<header class="site-header">
<div class="header-inner">
<a class="brand" href="{rel(key, '')}">{icon('fa-wave-square')}<span>{SITE}<small>{TAGLINE}</small></span></a>
<nav class="main-nav" id="main-nav" aria-label="Main">
<form class="mobile-search" action="{root}search/" role="search"><label class="visually-hidden" for="q-m">Search the site</label><input id="q-m" type="search" name="q" placeholder="Search…"></form>
<ul>{''.join(items)}</ul></nav>
<form class="header-search" action="{root}search/" role="search"><label class="visually-hidden" for="q">Search the site</label><input id="q" type="search" name="q" placeholder="Search…"></form>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav">{icon('fa-bars')} Menu</button>
</div></header>'''

def sidebar_html(key):
    sec = section_of(key)
    if not sec:
        return ''
    secname = dict((s[0], s[1]) for s in SECTIONS)[sec]
    items = []
    for i, k in enumerate([sec] + children(sec)):
        cur = ' aria-current="page"' if k == key else ''
        cls = ' class="nav-parent"' if k == sec else ''
        items.append(f'<li{cls}><a href="{rel(key, k)}"{cur}>{icon(PAGE[k]["icon"])} {PAGE[k]["nav"] if k != sec else secname + " — overview"}</a></li>')
    note = ''
    if sec in ('fourier', 'laplace', 'z-transform'):
        note = f'<p class="nav-note">{icon("fa-book-open")} Formulas: <a href="{rel(key, "reference/transform-tables")}">transform tables</a> · <a href="{rel(key, "reference/notation")}">notation</a></p>'
    return (f'<aside class="section-nav" aria-label="{secname} section"><details open><summary>{icon(dict((s[0], s[2]) for s in SECTIONS)[sec])} {secname}</summary>'
            f'<nav aria-label="{secname} lessons"><ol>{"".join(items)}</ol></nav>{note}</details></aside>')

def breadcrumbs_html(key):
    if key == '':
        return ''
    crumbs = [f'<li><a href="{rel(key, "")}">Home</a></li>']
    sec = section_of(key)
    if sec and sec != key:
        crumbs.append(f'<li><a href="{rel(key, sec)}">{PAGE[sec]["title"]}</a></li>')
    crumbs.append(f'<li><span aria-current="page">{PAGE[key]["title"]}</span></li>')
    return f'<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>{"".join(crumbs)}</ol></nav>'

def pager_html(key):
    if key not in ORDER:
        return ''
    i = ORDER.index(key)
    out = '<nav class="pager" aria-label="Previous and next lesson">'
    if i > 0:
        k = ORDER[i - 1]
        out += f'<a class="prev" href="{rel(key, k)}" rel="prev"><small>{icon("fa-arrow-left")} Previous</small>{PAGE[k]["title"]}</a>'
    if i < len(ORDER) - 1:
        k = ORDER[i + 1]
        out += f'<a class="next" href="{rel(key, k)}" rel="next"><small>Next {icon("fa-arrow-right")}</small>{PAGE[k]["title"]}</a>'
    return out + '</nav>'

def footer_html(key):
    links = [('about', 'About'), ('reference/notation', 'Notation'), ('reference/transform-tables', 'Transform tables'),
             ('reference/bibliography', 'Bibliography'), ('exercises/solutions', 'Solutions index'), ('search', 'Search')]
    lis = ''.join(f'<li><a href="{rel(key, k)}">{t}</a></li>' for k, t in links)
    return (f'<footer class="site-footer"><div class="footer-inner"><nav aria-label="Footer"><ul>{lis}</ul></nav>'
            f'<p>{icon("fa-wave-square")} {SITE} · Math by KaTeX · Diagrams by p5.js · Icons by Font Awesome Free</p></div></footer>')

CDN = {
    'katex_css': 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css',
    'katex_js': 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js',
    'katex_ar': 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js',
    'fa': 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css',
    'p5': 'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.4/p5.min.js',
    'hljs_css': 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css',
    'hljs': 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js',
    'hljs_py': 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/python.min.js',
}

def render(key, body_html, has_diagrams, has_code, wide):
    pg = PAGE[key]
    root = root_prefix(key)
    title = SITE if key == '' else f'{pg["title"]} — {SITE}'
    css_extra = f'<link rel="stylesheet" href="{CDN["hljs_css"]}">' if has_code else ''
    js = [f'<script defer src="{CDN["katex_js"]}"></script>', f'<script defer src="{CDN["katex_ar"]}"></script>']
    if has_code:
        js += [f'<script defer src="{CDN["hljs"]}"></script>', f'<script defer src="{CDN["hljs_py"]}"></script>']
    if has_diagrams:
        js += [f'<script defer src="{CDN["p5"]}"></script>', f'<script defer src="{root}js/diagrams.js"></script>']
    if key == 'search':
        js += [f'<script defer src="{root}js/search-index.js"></script>']
    js += [f'<script defer src="{root}js/site.js"></script>']
    header = ''
    if key != '':
        kicker = PAGE[section_of(key)]['title'] if section_of(key) else ('Site information' if key == 'about' else 'Site')
        header = (f'<header><p class="kicker">{icon(pg["icon"])} {kicker}</p><h1>{pg["title"]}</h1>'
                  f'<p class="lede">{pg["desc"]}</p></header>')
    side = '' if wide else sidebar_html(key)
    layout_cls = 'layout layout--wide' if (wide or not side) else 'layout'
    return f'''<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(pg['desc'])}">
<script>document.documentElement.className = 'js';</script>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23f9d6e2'/%3E%3Cpath d='M8 40 L18 40 L18 22 L30 22 L30 40 L42 40 L42 22 L56 22' fill='none' stroke='%23a8584a' stroke-width='6' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="{CDN['fa']}">
<link rel="stylesheet" href="{CDN['katex_css']}">
{css_extra}
<link rel="stylesheet" href="{root}css/style.css">
<link rel="stylesheet" href="{root}css/site.css">
{''.join(js)}
</head>
<body data-root="{root}">
<a class="skip-link" href="#main">Skip to main content</a>
{nav_html(key)}
<div class="{layout_cls}">
{side}
<main id="main" tabindex="-1">
{breadcrumbs_html(key)}
<article class="lesson">
{header}
{body_html}
</article>
{pager_html(key)}
</main>
</div>
{footer_html(key)}
</body>
</html>
'''

# ---------------------------------------------------------------- build
def text_of(soup):
    t = soup.get_text(' ', strip=True)
    return re.sub(r'\s+', ' ', t)

def build():
    search = []
    stats = dict(pages=0, diagrams=0, code=0, examples=0, theorems=0, proofs=0)
    # exercise pages first (the solutions index needs their data)
    bodies = {}
    for k in EXPAGES:
        bodies[k] = build_exercise_page(k)
    for key in [p[0] for p in PAGES]:
        if key in EXPAGES:
            soup = bodies[key]
        elif key == 'exercises/solutions':
            soup = build_solutions_page(key)
        elif key == 'exercises':
            soup = build_exercises_parent(key)
        elif key == '':
            soup = frag(HOME_HTML(lambda k: rel('', k), icon))
            soup = clean_wp(soup, key)
        elif key == 'search':
            soup = frag('<div class="search-page"><form action="./" role="search" onsubmit="return false">'
                        '<label class="visually-hidden" for="search-input">Search terms</label>'
                        '<input id="search-input" type="search" name="q" placeholder="e.g. Gibbs, region of convergence, partial fractions" autofocus>'
                        '</form><p id="search-status" role="status" aria-live="polite">Search needs JavaScript. '
                        'Without it, use the <a href="../reference/glossary/">glossary</a> or the section menus.</p>'
                        '<ol id="search-results" class="search-results"></ol></div>')
        else:
            raw = CONTENT[key]
            for a, b in CONTENT_FIXES.get(key, []):
                assert a in raw, f'content fix not found on {key}: {a[:60]}'
                raw = raw.replace(a, b)
            soup = clean_wp(frag(raw), key)
        # page-specific additions
        if key == 'reference/bibliography':
            insert_after_heading(soup, '<classic-papers', BIB_EXTRA, key)
        if key == 'about':
            tech = soup.find(id='technical-notes')
            for sib in list(tech.find_next_siblings()):
                sib.decompose()
            tech.insert_after(frag(ABOUT_TECH(lambda k: rel(key, k))))
        if key == 'reference/transform-tables':
            for wrap in soup.find_all('div', class_='table-wrap'):
                h = wrap.find_previous('h2')
                wrap['data-filter-table'] = h.get_text(' ', strip=True) if h else 'table'
        for (where, h) in EXTRA_HTML.get(key, []):
            insert_after_heading(soup, where, h(lambda k: rel(key, k)), key)
        for d in DIAGRAMS.get(key, []):
            insert_after_heading(soup, d['at'], diagram_html(d), key)
            stats['diagrams'] += 1
        for c in CODE.get(key, []):
            insert_after_heading(soup, c['at'], code_html(c), key)
            stats['code'] += 1
        if key in META:
            soup.insert(0, frag(guide_html(key)))
            soup.append(frag(wrap_html(key)))
        stats['examples'] += len(soup.select('.box--example'))
        stats['theorems'] += len(soup.select('.box--theorem'))
        stats['proofs'] += len(soup.select('.box--proof'))
        body = str(soup)
        has_d = 'data-diagram=' in body
        has_c = 'language-python' in body
        wide = key in ('', 'search', 'about')
        page = render(key, body, has_d, has_c, wide)
        outdir = os.path.join(OUT, key) if key else OUT
        os.makedirs(outdir, exist_ok=True)
        with open(os.path.join(outdir, 'index.html'), 'w') as f:
            f.write(page)
        stats['pages'] += 1
        if key != 'search':
            heads = ' '.join(h.get_text(' ', strip=True) for h in soup.find_all(['h2', 'h3']))
            txt = text_of(soup)
            txt = re.sub(r'\\\(|\\\)|\\\[|\\\]', ' ', txt)
            search.append(dict(t=PAGE[key]['title'], u=(key + '/') if key else '', s=PAGE[section_of(key)]['title'] if section_of(key) else 'Site',
                               d=PAGE[key]['desc'], h=heads, b=txt[:12000]))
    with open(os.path.join(OUT, 'js', 'search-index.js'), 'w') as f:
        f.write('/* Generated search index: page titles, headings, descriptions and text. */\nwindow.TMM_SEARCH = ' +
                json.dumps(search, ensure_ascii=False, separators=(',', ':')) + ';\n')
    n_ex = sum(len(v) for v in EXINDEX.values())
    print('built', stats, 'exercises', n_ex)

if __name__ == '__main__':
    build()

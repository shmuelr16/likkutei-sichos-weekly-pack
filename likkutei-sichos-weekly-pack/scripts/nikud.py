"""Vocalize a study-sheet text with Dicta Nakdan, keep the quote marks, apply manual fixes.

Usage: python3 nikud.py text.txt text_final.json [fixes.json]

text.txt format (blocks separated by a blank line):
    # כותרת סעיף          -> heading   (t='h')
    > פסקת סיום / מסגרת    -> closing box (t='q')
    any other block        -> paragraph (t='p')
Write the consonants exactly as printed (ktiv male is fine). Use “ ” for speech quotes,
‘ ’ for scare quotes, " for abbreviations (חז"ל) and ' for geresh (ה').

fixes.json: optional list of [wrong, right] pairs, applied after Dicta (on top of COMMON_FIXES).
Dicta makes ~1-2% errors: always proofread the output against the source image.
"""
import json, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor

URL = 'https://nakdan-u1-0.loadbalancer.dicta.org.il/api'
NIKC = re.compile('[֑-ׇ]')
HEB = re.compile('[א-ת]')
QQ = '"\'״׳“”‘’'

# Errors Dicta repeated in Chabad texts (Vayeshev 5752 proofread). Extend per sicha.
COMMON_FIXES = [
    ('אַדְמוֹ״ר', 'אַדְמוּ״ר'), ('חָזָ״ל', 'חֲזַ״ל'), ('הַמָּהָרָ״שׁ', 'הַמַּהֲרַ״שׁ'), ('הָרָשָׁ״ב', 'הָרַשַׁ״ב'),
    ('שֶׂה׳', 'שֶׁה׳'), ('מָה׳', 'מֵה׳'), ('הַזָּקָן', 'הַזָּקֵן'), ('לִקְדוֹשָׁה', 'לִקְדֻשָּׁה'),
    ('הַגָּלוּיוֹת', 'הַגָּלֻיּוֹת'), ('הַמַּעֲיָנוֹת', 'הַמַּעְיָנוֹת'), ('הַצִּדְקָנִית', 'הַצַּדְקָנִית'),
]
# Words Dicta cannot handle (Chabad spelling of the Name etc.): consonants -> full vocalized form.
WORD_FIX = {'אלקיה': 'אֱלֹקֶיהָ', 'באלקות': 'בֶּאֱלֹקוּת', 'אלקות': 'אֱלֹקוּת', 'אלקים': 'אֱלֹקִים'}


def nakdan(text):
    body = json.dumps({"task": "nakdan", "data": text, "genre": "modern", "addmorph": False,
                       "keepqq": True, "nodageshdefmem": False, "patachma": False, "keepmetagim": False}).encode()
    # curl, not urllib: Python SSL fails against this host on macOS.
    out = subprocess.run(['curl', '-s', '-m', '90', '-X', 'POST', URL, '-H', 'Content-Type: application/json',
                          '--data-binary', '@-'], input=body, capture_output=True).stdout
    return json.loads(out)


def voc(s):
    out = []
    for w in nakdan(s):
        word = w['word']
        if w['sep'] or not w.get('options'):
            out.append(word)
        elif word in WORD_FIX:
            out.append(WORD_FIX[word])
        else:
            out.append(w['options'][0].replace('|', '').replace('ֽ', '').replace('ׇ', 'ָ'))
    return unicodedata.normalize('NFC', ''.join(out))


def end_of_cluster(s, i):
    while i < len(s) and NIKC.match(s[i]):
        i += 1
    return i


def restore(src, v):
    """Dicta flattens curly quotes and may change spelling, so align word by word."""
    st, vt = src.split(' '), v.split(' ')
    assert len(st) == len(vt), ('word count changed', src[:50])
    out = []
    for s, w in zip(st, vt):
        if not any(c in s for c in '“”‘’'):
            out.append(w.replace('"', '״').replace("'", '׳'))
            continue
        core = ''.join(c for c in w if c not in QQ)
        li = [i for i, c in enumerate(s) if HEB.match(c)]
        lead, trail = s[:li[0]], s[li[-1] + 1:]
        mids = [c for c in s[li[0]:li[-1] + 1] if c in '‘“']
        vi = [i for i, c in enumerate(core) if HEB.match(c)]
        body = core[vi[0]:end_of_cluster(core, vi[-1] + 1)]
        for c in mids:  # quote right after a one-letter prefix (ב‘…)
            j = end_of_cluster(body, 1)
            body = body[:j] + c + body[j:]
        out.append(lead + body + trail)
    return ' '.join(out)


def main(src_txt, out_json, fixes_json=None):
    fixes = COMMON_FIXES + (json.load(open(fixes_json)) if fixes_json else [])
    blocks = []
    for chunk in open(src_txt, encoding='utf-8').read().strip().split('\n\n'):
        chunk = chunk.strip()
        t = 'h' if chunk.startswith('# ') else 'q' if chunk.startswith('> ') else 'p'
        blocks.append({'t': t, 'src': chunk[2:] if t != 'p' else chunk})
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(lambda b: voc(b['src']), blocks))
    for b, v in zip(blocks, res):
        v = restore(b['src'], v)
        for a, c in fixes:
            v = v.replace(a, c)
        b['v'] = v
    json.dump(blocks, open(out_json, 'w'), ensure_ascii=False, indent=1)
    for b in blocks:
        print(b['t'], b['v'], '\n')


if __name__ == '__main__':
    main(*sys.argv[1:])

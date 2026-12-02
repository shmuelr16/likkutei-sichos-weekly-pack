"""Build the "booklet" study sheet (style 3) from nikud.py output.

Usage: python3 build.py text_final.json config.json out_dir

config.json keys (all strings, HTML allowed):
  title_plain  – <title> of the page             e.g. "וישב א׳ – הופכים את העולם בצרפת"
  title        – big title (vocalized)            e.g. "וַיֵּשֶׁב א׳"
  headline     – cover headline, <br> allowed     e.g. "הוֹפְכִים אֶת הָעוֹלָם<br>בְּצָרְפַת!"
  sub          – script subtitle in even headers  e.g. "הופכים את העולם בצרפת"
  tab          – odd-page tab, <br> allowed       e.g. "פָּרָשַׁת<br>וַיֵּשֶׁב א׳"
  kick         – small line on the cover          e.g. "שַׁבַּת פָּרָשַׁת וַיֵּשֶׁב · ה׳תשנ״ב"
  src          – cover credit line                e.g. "דף לימוד מנוקד · מתוך ״…״"
  cr_even / cr_odd – footer credit lines
  cover        – [left, center, right] image paths (center = the Rebbe, only per rule 3)
  header       – [right-narrow, center, left-narrow] image paths
Writes out_dir/daf.html + out_dir/img/*.jpg and copies the fonts dir if it sits next to this script.
Then: python3 ../render.py out_dir/daf.html out.pdf prev_dir
"""
import json, os, shutil, sys
from PIL import Image, ImageEnhance, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))


def prep(src, ratio, out, w, cx=.5, cy=.3, fade=0.0):
    im = Image.open(src).convert('RGB')
    W, H = im.size
    if W / H > ratio:
        nw = int(H * ratio); x = int((W - nw) * cx); im = im.crop((x, 0, x + nw, H))
    else:
        nh = int(W / ratio); y = int((H - nh) * cy); im = im.crop((0, y, W, y + nh))
    im = ImageEnhance.Color(ImageOps.autocontrast(im, cutoff=1)).enhance(1.1)
    if fade:
        im = Image.blend(im, Image.new('RGB', im.size, (248, 250, 255)), fade)
    im.resize((w, int(w / ratio)), Image.LANCZOS).save(out, quality=86)


def main(text_json, cfg_json, out_dir):
    cfg = json.load(open(cfg_json))
    os.makedirs(out_dir + '/img', exist_ok=True)
    for (p, name), fade in zip(zip(cfg['cover'], ['cover_l', 'cover_c', 'cover_r']), [.12, 0, .12]):
        prep(p, .36, f'{out_dir}/img/{name}.jpg', 700, fade=fade)
    for p, name, ratio, w in zip(cfg['header'], ['head_r', 'head_c', 'head_l'], [.3, 1.25, .3], [200, 500, 200]):
        prep(p, ratio, f'{out_dir}/img/{name}.jpg', w, cy=.12)
    tr = str.maketrans({'“': '"', '”': '"', '‘': "'", '’': "'"})   # quotes like the printed booklets
    blocks = [{'t': b['t'], 'v': b['v'].translate(tr)} for b in json.load(open(text_json))]
    html = open(HERE + '/template.html').read()
    for k in ['title_plain', 'title', 'headline', 'sub', 'tab', 'kick', 'src', 'cr_even', 'cr_odd']:
        html = html.replace('__' + k.upper() + '__', cfg.get(k, ''))
    html = html.replace('__BLOCKS__', json.dumps(blocks, ensure_ascii=False).replace('</', '<\\/'))
    open(out_dir + '/daf.html', 'w').write(html)
    if not os.path.isdir(out_dir + '/fonts'):
        print('NOTE: put FrankRuhlLibre-{400,700,900}-hebrew.woff2 in', out_dir + '/fonts')
    print('wrote', out_dir + '/daf.html', len(blocks), 'blocks')


if __name__ == '__main__':
    main(*sys.argv[1:])

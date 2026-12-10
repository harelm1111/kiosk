"""Pulls the newest products from led4light.co.il into products.json for the kiosk screensaver.
One request per run (site rule: be gentle). Keeps the old file if anything looks wrong."""
import html, json, re, sys, urllib.parse, urllib.request

URL = 'https://www.led4light.co.il/category/' + urllib.parse.quote('המבחר-המלא') + '?OrderBy=7'
MAX = 16

def clean(name):
    name = html.unescape(name).replace('\u00a0', ' ')
    parts = [p.strip() for p in re.split(r'\s+-\s+', name)]
    parts = [p for p in parts if p and not re.search(r'בהזמנה|מינימום|להזמנה', p)]
    name = ' - '.join(parts) or name
    return re.sub(r'\s+', ' ', name).strip()[:80]

def parse(text):
    out, seen = [], set()
    attr = lambda b, n: (re.search(n + r'''=(["'])(.*?)\1''', b, re.S) or [None, None, None])[2]
    for b in re.split(r'''class=["']boxItem-wrap["']''', text)[1:]:
        img, name = attr(b, 'image_src'), attr(b, 'ee_list_itemname')
        if not img or not name or img in seen or not re.fullmatch(r'[\w-]+', img):
            continue
        seen.add(img)
        cat = html.unescape(attr(b, 'ee_list_category') or '').split('/')[-1].strip()
        out.append([img, clean(name), cat or 'חדש באתר'])
        if len(out) >= MAX:
            break
    return out

def main():
    if len(sys.argv) > 1:
        raw = open(sys.argv[1], 'rb').read()
    else:
        req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (LED4Light store kiosk updater)'})
        raw = urllib.request.urlopen(req, timeout=60).read()
    items = parse(raw.decode('cp1255', errors='replace'))
    print(f'found {len(items)} products')
    for i in items:
        print(' | '.join(i))
    if len(items) < 4:
        sys.exit('too few products - keeping the old products.json')
    with open('products.json', 'w', encoding='utf-8') as f:
        json.dump(items, f, ensure_ascii=False, indent=0)

if __name__ == '__main__':
    main()

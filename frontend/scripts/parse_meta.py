import json, re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8', errors='replace')

p = r'C:\Users\ACER\.claude\projects\E--ShopFlow\bff10b54-19e9-4861-89c9-7df0e19cfe6a\tool-results\mcp-plugin_figma_figma-get_metadata-1797236462347-0ul0va.txt'
data = json.load(open(p, encoding='utf-8'))
# find the XML payload
text = None
for item in data:
    if isinstance(item, dict) and 'text' in item and len(item['text']) > 10000:
        text = item['text']
        break
if text is None:
    text = max((i['text'] for i in data if isinstance(i, dict)), key=len)

# strip any leading non-xml junk
start = text.find('<')
xml = text[start:]
root = ET.fromstring(xml)

def attrs(el):
    a = el.attrib
    return {k: a.get(k) for k in ('id', 'name', 'type', 'width', 'height', 'x', 'y') if a.get(k)}

def walk(el, depth, max_depth=3):
    print('  ' * depth + f"{el.tag} {attrs(el)}")
    if depth < max_depth:
        for ch in el:
            walk(ch, depth + 1, max_depth)

print("ROOT:", root.tag, attrs(root))
children = list(root)
print(f"root children count: {len(children)}")
for ch in children:
    walk(ch, 1, 2)
# Count all descendants
all_nodes = list(root.iter())
print(f"total nodes in tree: {len(all_nodes)}")
from collections import Counter
c = Counter(n.tag for n in all_nodes)
print("tag counts:", dict(c))

#!/usr/bin/env python3
"""data/game.json ni o'yin HTML fayliga (GAME_DATA bloki) joylaydi.
Ishlatish: python3 tools/inline_data.py <o'yin.html> [data/game.json]
Narx, tarif va balanslarni faqat data/game.json da tahrirlang."""
import json, sys, os
html = sys.argv[1]
js = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'game.json')
data = json.load(open(js, encoding='utf-8'))
s = open(html, encoding='utf-8').read()
a = s.index('/*DATA*/') + 8
b = s.index('/*END*/')
s = s[:a] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + s[b:]
open(html, 'w', encoding='utf-8').write(s)
print('data/game.json joylandi:', len(s[a:b]), 'bayt')

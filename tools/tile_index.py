"""Vytvorí tiles/ortofoto/index.json: zoznam existujúcich dlaždíc ortofota.

Aplikácia podľa neho nepýta dlaždice, ktoré neexistujú (bez chýb 404 v konzole).
Spustiť z koreňa repa po každej výmene dlaždíc:  python tools/tile_index.py
Formát: {"z": {"x": [[y_od, y_do], ...]}}
"""
import json
import os

ROOT = os.path.join('tiles', 'ortofoto')
index = {}
count = 0
for z in sorted((d for d in os.listdir(ROOT) if d.isdigit()), key=int):
    index[z] = {}
    for x in sorted((d for d in os.listdir(os.path.join(ROOT, z)) if d.isdigit()), key=int):
        ys = sorted(int(f.split('.')[0]) for f in os.listdir(os.path.join(ROOT, z, x)) if f.endswith('.webp'))
        if not ys:
            continue
        ranges = [[ys[0], ys[0]]]
        for y in ys[1:]:
            if y == ranges[-1][1] + 1:
                ranges[-1][1] = y
            else:
                ranges.append([y, y])
        index[z][x] = ranges
        count += len(ys)

with open(os.path.join(ROOT, 'index.json'), 'w') as f:
    json.dump(index, f, separators=(',', ':'))
print(f'{count} dlaždic zapsáno do {ROOT}/index.json')

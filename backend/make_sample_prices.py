"""Creates data/prices_sample.csv: SAMPLE prices for demonstration only (not real market data).

To use real data, replace data/prices_sample.csv with a file that has the same columns:
date (YYYY-MM-01), district, crop, modal_price (rupees per quintal).
"""
import csv, math, random
from pathlib import Path

random.seed(42)
YEARS = range(2019, 2027)
LAST = (2026, 11)
LEVELS = {  # typical harvest-time price per year, rupees per quintal (illustrative)
    'chilli':    [11000, 8500, 9000, 15000, 21000, 14500, 11000, 15500],
    'cotton':    [6000, 6200, 7500, 7800, 7200, 6900, 7000, 7100],
    'maize':     [1700, 1800, 2000, 2200, 2150, 2100, 2050, 2150],
    'turmeric':  [7000, 6500, 7500, 8800, 13000, 15500, 13500, 14000],
    'groundnut': [5200, 5400, 6000, 6200, 6300, 6500, 6400, 6600],
}
rows = []
for crop, levels in LEVELS.items():
    for yi, y in enumerate(YEARS):
        for m in range(1, 13):
            if (y, m) > LAST:
                continue
            price = levels[yi] * (1 + 0.05 * math.sin(2 * math.pi * (m - 3) / 12)) * (1 + random.uniform(-0.03, 0.03))
            if crop == 'chilli' and y == 2026 and m >= 7:
                price *= 1.25  # prices rising now, which tempts farmers to sow chilli
            rows.append((f'{y}-{m:02d}-01', 'guntur', crop, round(price)))

out = Path(__file__).parent / 'data' / 'prices_sample.csv'
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['date', 'district', 'crop', 'modal_price'])
    w.writerows(rows)
print('wrote', len(rows), 'rows to', out)

"""Risk scoring for SowWise. Simple, explainable rules (not a price prediction)."""
import json
import statistics
from collections import defaultdict
from pathlib import Path

from db import Price, Plan

CROPS = json.loads((Path(__file__).parent / 'data' / 'crops.json').read_text(encoding='utf-8'))
W_PRICE, W_SUPPLY, W_COST = 0.45, 0.40, 0.15


def level(score):
    return 'low' if score < 25 else 'medium' if score < 50 else 'high'


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def percentile(values, q):
    s = sorted(values)
    k = (len(s) - 1) * q
    f = int(k)
    c = min(f + 1, len(s) - 1)
    return s[f] + (s[c] - s[f]) * (k - f)


def crop_year(d, months):
    wraps = max(months) >= 10 and min(months) <= 3
    return d.year - 1 if wraps and d.month <= 3 else d.year


def yearly_harvest_prices(rows, months):
    buckets = defaultdict(list)
    for r in rows:
        if r.date.month in months:
            buckets[crop_year(r.date, months)].append(r.modal_price)
    return sorted((y, sum(v) / len(v)) for y, v in buckets.items() if len(v) >= 2)


def price_part(rows, months):
    yearly = yearly_harvest_prices(rows, months)
    if len(yearly) < 3:
        return None
    prices = [p for _, p in yearly]
    mean = statistics.mean(prices)
    cv = statistics.pstdev(prices) / mean
    worst, worst_year = 0.0, None
    for (_, a), (y2, b) in zip(yearly, yearly[1:]):
        drop = (a - b) / a
        if drop > worst:
            worst, worst_year = drop, y2
    recent = sorted(rows, key=lambda r: r.date)[-3:]
    current = sum(r.modal_price for r in recent) / len(recent)
    ratio = current / mean
    score = 100 * (0.6 * clamp(cv / 0.4) + 0.4 * clamp(worst / 0.4))
    if ratio > 1.15:
        score += clamp((ratio - 1.15) / 0.35) * 20
    return {
        'score': min(100, score), 'history': yearly, 'prices': prices,
        'worst_drop': worst, 'worst_drop_year': worst_year,
        'current': current, 'typical': mean, 'ratio': ratio,
    }


def evaluate(crop, acres, cost, rows_by_crop, base_plans):
    cfg = CROPS[crop]
    price = price_part(rows_by_crop.get(crop, []), cfg['harvest_months'])
    if price is None:
        return None

    plans = {c: base_plans.get(c, 0.0) for c in CROPS}
    plans[crop] += acres
    total = sum(plans.values())
    share = plans[crop] / total
    normal = cfg['normal_share']
    supply_score = 100 * clamp((share / normal - 1) / 1.0)

    income_low = cfg['yield_q_per_acre'] * percentile(price['prices'], 0.25)
    income_mid = cfg['yield_q_per_acre'] * percentile(price['prices'], 0.5)
    cost_score = 100 * clamp((1.3 - income_low / cost) / 0.6)

    overall = W_PRICE * price['score'] + W_SUPPLY * supply_score + W_COST * cost_score
    return {
        'score': round(overall), 'level': level(overall),
        'price': price, 'supply_score': supply_score, 'share': share, 'normal': normal,
        'cost_score': cost_score, 'income_low': income_low, 'income_mid': income_mid, 'cost': cost,
        'neighbours': [{'crop': c, 'acres': round(plans[c], 1), 'share': round(plans[c] / total, 3),
                        'normal_share': CROPS[c]['normal_share']} for c in CROPS],
    }


def compute(session, district, crop, acres, cost, own_in_db=False):
    rows = session.query(Price).filter(Price.district == district).all()
    rows_by_crop = defaultdict(list)
    for r in rows:
        rows_by_crop[r.crop].append(r)
    base = defaultdict(float)
    for p in session.query(Plan).filter(Plan.district == district).all():
        base[p.crop] += p.acres
    if own_in_db:
        base[crop] = max(0.0, base[crop] - acres)

    main = evaluate(crop, acres, cost, rows_by_crop, base)
    if main is None:
        return None

    alternatives = []
    for other, cfg in CROPS.items():
        if other == crop:
            continue
        alt = evaluate(other, acres, cfg['cost_per_acre'], rows_by_crop, base)
        if alt and alt['score'] < main['score']:
            alternatives.append({'crop': other, 'score': alt['score'], 'level': alt['level'],
                                 'income_low': round(alt['income_low']), 'cost': cfg['cost_per_acre']})
    alternatives.sort(key=lambda a: a['score'])

    p = main['price']
    return {
        'district': district, 'crop': crop, 'acres': acres, 'cost': cost,
        'score': main['score'], 'level': main['level'],
        'components': {
            'price': {'score': round(p['score']), 'level': level(p['score']),
                      'worst_drop_pct': round(p['worst_drop'] * 100)},
            'supply': {'score': round(main['supply_score']), 'level': level(main['supply_score']),
                       'share_pct': round(main['share'] * 100), 'normal_pct': round(main['normal'] * 100)},
            'cost': {'score': round(main['cost_score']), 'level': level(main['cost_score']),
                     'income_low': round(main['income_low']), 'cost': round(cost)},
        },
        'current': {'price': round(p['current']), 'typical': round(p['typical']),
                    'above_pct': round((p['ratio'] - 1) * 100)},
        'price_history': [{'year': y, 'price': round(v)} for y, v in p['history']],
        'worst_drop_year': p['worst_drop_year'],
        'neighbours': main['neighbours'],
        'alternatives': alternatives[:3],
        'sample_data': True,
    }

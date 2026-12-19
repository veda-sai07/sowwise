import csv
from datetime import date
from pathlib import Path
from db import Base, engine, SessionLocal, Price, Plan

DATA = Path(__file__).parent / 'data'
SAMPLE_SHARES = {'chilli': 0.42, 'cotton': 0.25, 'maize': 0.12, 'turmeric': 0.08, 'groundnut': 0.13}


def load_prices(session, csv_path=DATA / 'prices_sample.csv'):
    session.query(Price).delete()
    with open(csv_path, encoding='utf-8') as f:
        for r in csv.DictReader(f):
            y, m, d = map(int, r['date'].split('-'))
            session.add(Price(date=date(y, m, d), district=r['district'].strip().lower(),
                              crop=r['crop'].strip().lower(), modal_price=float(r['modal_price'])))


def seed_plans(session, district='guntur', total_acres=60):
    """Sample plans of nearby farmers: chilli is over-planned (42% against a normal 25%)."""
    session.query(Plan).delete()
    for crop, share in SAMPLE_SHARES.items():
        acres = share * total_acres
        n = max(1, round(acres / 3))
        for _ in range(n):
            session.add(Plan(district=district, crop=crop, acres=round(acres / n, 2), source='sample'))


def reset_user_plans(session):
    session.query(Plan).filter(Plan.source == 'user').delete()


def seed_all():
    Base.metadata.create_all(engine)
    with SessionLocal() as s:
        load_prices(s)
        seed_plans(s)
        s.commit()


def seed_if_empty():
    Base.metadata.create_all(engine)
    with SessionLocal() as s:
        if s.query(Price).count() == 0:
            load_prices(s)
        if s.query(Plan).count() == 0:
            seed_plans(s)
        s.commit()


if __name__ == '__main__':
    seed_all()
    print('Database ready.')

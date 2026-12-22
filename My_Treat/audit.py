"""Run with python3 audit.py. Recreate the local listing view from the research CSV."""
import csv
from pathlib import Path
import json
from statistics import median
from collections import Counter
from decimal import Decimal

ROOT = Path(__file__).resolve().parent
with (ROOT/'listings.csv').open(encoding='utf-8-sig',newline='') as f:
    rows = [dict(name=r['restaurant'],city=r['city'],cost=int(r['displayed_INR_for_two']),url=r['source']) for r in csv.DictReader(f)]
assert len({r['url'].removesuffix('/menu') for r in rows}) == len(rows)
assert all(r['url'].startswith('https://www.swiggy.com/restaurants/') and r['cost']>0 for r in rows)
(ROOT/'data.js').write_text('const LISTINGS = '+json.dumps(rows,ensure_ascii=False,indent=1)+';\n', encoding='utf-8')
for city in sorted({r['city'] for r in rows}):
    prices=[r['cost'] for r in rows if r['city']==city]
    print(city,'n',len(prices),'median cost for two', median(prices),
          'rough shortlists at INR 2000 for 4/5/6/8', [sum(p*n<=4000 for p in prices) for n in [4,5,6,8]])

with (ROOT/'campus.csv').open(encoding='utf-8-sig',newline='') as f:
    tests=[r for r in csv.DictReader(f) if any(r.values())]
if not tests:
    print('No campus observations recorded. Listing data is secondary research only.')
    raise SystemExit
assert all(r['anonymous_id'] and r['campus'] and r['arm'] in ('ordinary','treat') for r in tests)
assert len({r['anonymous_id'] for r in tests})==len(tests)
for campus,arm in sorted(Counter((r['campus'],r['arm']) for r in tests)):
    cohort=[r for r in tests if r['campus']==campus and r['arm']==arm]
    times=[]
    valid=0
    for r in cohort:
        if r['confirmed_max_INR'] and r['seconds']:
            ok=(Decimal(r['confirmed_max_INR'])<=Decimal(r['budget_INR'])
                and 0<Decimal(r['seconds'])<=180 and r['all_guests_served']=='1'
                and r['extras_understood']=='1' and r['would_send']=='1'
                and Decimal(r['confirmed_max_INR'])==Decimal(r['answer_key_INR']))
            if ok:
                valid+=1
                times.append(Decimal(r['seconds']))
    print(campus,arm,'valid plans',valid,'of',len(cohort),'median seconds among successes',median(times) if times else 'n/a')

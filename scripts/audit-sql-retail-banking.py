"""Independent business checks for Retail Banking SQL reference results."""
import json,collections
from decimal import Decimal,ROUND_HALF_UP
from pathlib import Path
from datetime import date,datetime
root=Path(__file__).resolve().parents[1]
cat=json.loads((root/'server/sql-retail-banking-catalog.json').read_text())
expected=json.loads((root/'server/sql-retail-banking-expected.json').read_text())
def money(v):return float(Decimal(str(v)).quantize(Decimal('.01'),rounding=ROUND_HALF_UP))
for i,fixture in enumerate(cat['fixtures']):
 rows={t['name']:[dict(zip(t['columns'],r)) for r in t['rows']] for t in fixture['tables']}
 accounts={r['account_id']:r for r in rows['accounts']};customers={r['customer_id']:r for r in rows['customers']}
 vnd=lambda r:accounts[r['account_id']]['currency']=='VND'
 active=[r for r in rows['term_deposits'] if vnd(r) and r['start_date']<='2026-03-31'<r['maturity_date'] and r['deposit_status']!='CANCELLED']
 tx=[r for r in rows['account_transactions'] if vnd(r) and r['transaction_status']=='POSTED' and '2026-01-01'<=r['transaction_time']<'2026-04-01']
 march=[r for r in tx if r['transaction_time']>='2026-03-01']
 def result(n):
  r=expected[f'sql-retail-banking-{n:02}'][i]['result'];return [dict(zip(r['columns'],v)) for v in r['values']]
 def equal(n,want):
  canon=lambda rs:sorted(json.dumps({k:(int(v) if isinstance(v,float) and v.is_integer() else v) for k,v in r.items()},sort_keys=True,ensure_ascii=False) for r in rs)
  assert canon(result(n))==canon(want),f'fixture {i}, case {n}: business mismatch'
 equal(1,[{k:a[k] for k in ['account_id','customer_id','account_type']} for a in accounts.values() if a['currency']=='VND' and a['account_status']=='ACTIVE'])
 equal(3,[dict(branch_id=b['branch_id'],accounts=sum(a['branch_id']==b['branch_id'] for a in accounts.values())) for b in rows['branches']])
 flow=collections.defaultdict(float)
 for t in march:flow[t['account_id']]+=t['amount']*(1 if t['direction']=='IN' else -1)
 equal(5,[dict(account_id=k,net_flow_vnd=v) for k,v in flow.items()])
 equal(7,[{k:d[k] for k in ['deposit_id','customer_id','principal_amount']} for d in active])
 bs=collections.defaultdict(list)
 for b in rows['account_balance_daily']:
  if vnd(b) and '2026-03-01'<=b['balance_date']<'2026-04-01':bs[b['account_id']].append(b['closing_balance'])
 equal(8,[dict(account_id=k,average_balance_vnd=money(sum(v)/len(v))) for k,v in bs.items()])
 equal(10,[dict(customer_id=c['customer_id'],full_name=c['full_name']) for c in customers.values() if not any(a['customer_id']==c['customer_id'] for a in accounts.values())])
 totals=collections.defaultdict(float);balances=collections.defaultdict(float)
 for d in active:totals[accounts[d['account_id']]['branch_id']]+=d['principal_amount']
 for b in rows['account_balance_daily']:
  a=accounts[b['account_id']]
  if b['balance_date']=='2026-03-31' and vnd(b) and a['account_status']=='ACTIVE':balances[a['branch_id']]+=b['closing_balance']
 equal(11,[dict(branch_id=b['branch_id'],term_principal_vnd=totals[b['branch_id']]) for b in rows['branches']])
 equal(13,[dict(branch_id=b['branch_id'],casa_balance_vnd=balances[b['branch_id']],term_principal_vnd=totals[b['branch_id']],casa_pct=money(100*balances[b['branch_id']]/(balances[b['branch_id']]+totals[b['branch_id']]))) if balances[b['branch_id']]+totals[b['branch_id']] else dict(branch_id=b['branch_id'],casa_balance_vnd=0,term_principal_vnd=0,casa_pct=None) for b in rows['branches']])
 equal(19,[dict(deposit_id=d['deposit_id'],estimated_interest_vnd=money(Decimal(str(d['principal_amount']))*Decimal(str(d['interest_rate']))*d['term_months']/12)) for d in active])
 renewal=[]
 for d in rows['term_deposits']:
  for n in rows['term_deposits']:
   gap=(date.fromisoformat(n['start_date'])-date.fromisoformat(d['maturity_date'])).days
   if d['deposit_id']!=n['deposit_id'] and d['customer_id']==n['customer_id'] and vnd(d) and vnd(n) and d['deposit_status']!='CANCELLED' and n['deposit_status']!='CANCELLED' and d['maturity_date']<'2026-04-01' and n['start_date']<'2026-04-01' and 0<=gap<=7:renewal.append(dict(old_deposit_id=d['deposit_id'],new_deposit_id=n['deposit_id'],days_to_renew=gap))
 equal(26,renewal)
 gaps=[]
 for b in rows['account_balance_daily']:
  if not vnd(b) or not '2026-03-01'<=b['balance_date']<'2026-04-01':continue
  flow=sum(t['amount']*(1 if t['direction']=='IN' else -1) for t in march if t['account_id']==b['account_id'] and t['transaction_time'][:10]==b['balance_date'])
  gaps.append(dict(account_id=b['account_id'],balance_date=b['balance_date'],opening_balance=b['opening_balance'],net_flow_vnd=flow,expected_closing_vnd=b['opening_balance']+flow,actual_closing_vnd=b['closing_balance'],gap_vnd=b['closing_balance']-b['opening_balance']-flow))
 equal(40,gaps)
 assert any(r['gap_vnd']!=0 for r in result(40))==(i==2)
 print(f'Fixture {i}: 11 independent business checks passed')

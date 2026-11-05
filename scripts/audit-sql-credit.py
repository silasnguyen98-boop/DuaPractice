"""Independent Python checks of obligations, as-of risk, NPL and principal reconciliation."""
import json,collections
from datetime import date
from decimal import Decimal,ROUND_HALF_UP
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cat=json.loads((root/'server/sql-credit-catalog.json').read_text());expected=json.loads((root/'server/sql-credit-expected.json').read_text())
def rounded(x):return float(Decimal(str(x)).quantize(Decimal('.01'),rounding=ROUND_HALF_UP))
def days(a,b):return (date.fromisoformat(a)-date.fromisoformat(b)).days
for idx,fixture in enumerate(cat['fixtures']):
 rows={t['name']:[dict(zip(t['columns'],r)) for r in t['rows']] for t in fixture['tables']}
 loans={l['loan_id']:l for l in rows['loans']};customers={c['customer_id']:c for c in rows['customers']}
 snapshots={b['loan_id']:b for b in rows['loan_balance_daily'] if b['balance_date']=='2026-03-31'}
 payments=[p for p in rows['loan_payments'] if p['status']=='SUCCESS' and p['payment_date']<'2026-04-01']
 paid=collections.defaultdict(float)
 for p in payments:paid[p['schedule_id']]+=p['payment_amount']
 disb=collections.defaultdict(float);repaid=collections.defaultdict(float);coll=collections.defaultdict(float)
 for d in rows['loan_disbursements']:
  if d['disbursement_date']<'2026-04-01':disb[d['loan_id']]+=d['disbursement_amount']
 for p in payments:repaid[p['loan_id']]+=p['principal_paid']
 for c in rows['collaterals']:
  if c['status']=='ACTIVE' and c['valuation_date']<='2026-03-31':coll[c['loan_id']]+=c['asset_value']
 def latest(cut):
  r={}
  for x in rows['loan_risk_history']:
   if x['status']=='VALID' and x['as_of_date']<=cut and (x['loan_id'] not in r or (x['as_of_date'],x['risk_id'])>(r[x['loan_id']]['as_of_date'],r[x['loan_id']]['risk_id'])):r[x['loan_id']]=x
  return r
 risk=latest('2026-03-31');past=latest('2026-02-28')
 def result(n):
  r=expected[f'sql-credit-{n:02}'][idx]['result'];return [dict(zip(r['columns'],v)) for v in r['values']]
 checks=0
 def equal(n,want):
  global checks
  def canon(rs):return sorted(json.dumps({k:int(v) if isinstance(v,float) and v.is_integer() else v for k,v in r.items()},sort_keys=True) for r in rs)
  assert canon(result(n))==canon(want),f'fixture {idx}, case {n}: mismatch'
  checks+=1
 equal(11,[dict(schedule_id=s['schedule_id'],loan_id=s['loan_id'],total_due=s['total_due'],paid_vnd=paid[s['schedule_id']],remaining_vnd=max(s['total_due']-paid[s['schedule_id']],0)) for s in rows['loan_payment_schedule']])
 overdue=[s for s in rows['loan_payment_schedule'] if s['due_date']<'2026-03-31' and s['total_due']>paid[s['schedule_id']]]
 equal(12,[dict(schedule_id=s['schedule_id'],loan_id=s['loan_id'],due_date=s['due_date'],overdue_vnd=s['total_due']-paid[s['schedule_id']]) for s in overdue])
 equal(13,[dict(loan_id=l,disbursed_vnd=disb[l],principal_repaid_vnd=repaid[l]) for l in loans])
 equal(15,[dict(loan_id=l,closing_principal=b['closing_principal'],collateral_value_vnd=coll[l],ltv_pct=rounded(100*b['closing_principal']/coll[l]) if coll[l] else None) for l,b in snapshots.items()])
 equal(19,[dict(loan_id=l,original_amount=x['original_amount'],disbursed_vnd=disb[l],undisbursed_vnd=max(x['original_amount']-disb[l],0)) for l,x in loans.items()])
 due_march=[s for s in rows['loan_payment_schedule'] if '2026-03-01'<=s['due_date']<'2026-04-01']
 total=sum(s['total_due'] for s in due_march);collected=sum(min(s['total_due'],paid[s['schedule_id']]) for s in due_march)
 equal(20,[dict(due_vnd=total,collected_vnd=collected,collection_pct=rounded(100*collected/total) if total else None)])
 equal(21,[dict(loan_id=l,**{k:risk[l][k] if l in risk else None for k in ['as_of_date','days_past_due','risk_grade','provision_amount']}) for l in loans])
 oldest={}
 for s in rows['loan_payment_schedule']:
  if s['due_date']<='2026-03-31' and s['total_due']>paid[s['schedule_id']]:oldest[s['loan_id']]=min(oldest.get(s['loan_id'],s['due_date']),s['due_date'])
 dpd={l:days('2026-03-31',oldest[l]) if l in oldest else 0 for l in loans}
 equal(22,[dict(loan_id=l,oldest_unpaid_due=oldest.get(l),calculated_dpd=dpd[l]) for l in loans])
 known=sum(b['closing_principal'] for l,b in snapshots.items() if l in risk);npl=sum(b['closing_principal'] for l,b in snapshots.items() if l in risk and risk[l]['days_past_due']>=90);missing=sum(b['closing_principal'] for l,b in snapshots.items() if l not in risk)
 equal(31,[dict(known_outstanding_vnd=known,npl_outstanding_vnd=npl,npl_pct=rounded(100*npl/known) if known else None,missing_risk_outstanding_vnd=missing)])
 transitions={}
 for l,b in snapshots.items():
  if l not in past or l not in risk:continue
  key=(past[l]['delinquency_bucket'],risk[l]['delinquency_bucket']);x=transitions.setdefault(key,dict(from_bucket=key[0],to_bucket=key[1],loans=0,march_outstanding_vnd=0));x['loans']+=1;x['march_outstanding_vnd']+=b['closing_principal']
 equal(32,list(transitions.values()))
 vintage={}
 for l,b in snapshots.items():
  if l not in risk:continue
  first=min(d['disbursement_date'] for d in rows['loan_disbursements'] if d['loan_id']==l and d['disbursement_date']<'2026-04-01');key=first[:7]+'-01';x=vintage.setdefault(key,dict(vintage_month=key,loans=0,outstanding_vnd=0,dpd30plus_vnd=0));x['loans']+=1;x['outstanding_vnd']+=b['closing_principal'];x['dpd30plus_vnd']+=b['closing_principal'] if risk[l]['days_past_due']>=30 else 0
 for x in vintage.values():x['dpd30plus_pct']=rounded(100*x['dpd30plus_vnd']/x['outstanding_vnd']) if x['outstanding_vnd'] else None
 equal(33,list(vintage.values()))
 reconcile=[]
 for b in rows['loan_balance_daily']:
  if not '2026-03-01'<=b['balance_date']<'2026-04-01':continue
  inc=sum(d['disbursement_amount'] for d in rows['loan_disbursements'] if d['loan_id']==b['loan_id'] and d['disbursement_date']==b['balance_date']);dec=sum(p['principal_paid'] for p in payments if p['loan_id']==b['loan_id'] and p['payment_date']==b['balance_date']);exp=b['opening_principal']+inc-dec
  reconcile.append(dict(loan_id=b['loan_id'],balance_date=b['balance_date'],expected_increase_vnd=inc,expected_decrease_vnd=dec,expected_closing_vnd=exp,actual_closing_vnd=b['closing_principal'],gap_vnd=b['closing_principal']-exp))
 equal(35,reconcile);assert sum(r['gap_vnd']!=0 for r in result(35))==(1 if idx==2 else 0)
 branch={}
 for l,x in loans.items():
  z=branch.setdefault(x['branch_id'],dict(branch_id=x['branch_id'],loans=0,outstanding_vnd=0,overdue_vnd=0,collateral_vnd=0));z['loans']+=1;z['outstanding_vnd']+=snapshots[l]['closing_principal'] if l in snapshots else 0;z['overdue_vnd']+=sum(s['total_due']-paid[s['schedule_id']] for s in overdue if s['loan_id']==l);z['collateral_vnd']+=coll[l]
 equal(36,list(branch.values()))
 equal(39,[dict(loan_id=l,snapshot_dpd=b['days_past_due'],calculated_dpd=dpd[l],dpd_gap=b['days_past_due']-dpd[l]) for l,b in snapshots.items()])
 assert missing>0 if idx==2 else missing==0
 print(f'Fixture {idx}: {checks} independent Credit Analytics business checks passed')

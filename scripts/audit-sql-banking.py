"""Independently verify business definitions against generated native references."""
import json
from pathlib import Path
from decimal import Decimal,ROUND_HALF_UP
ROOT=Path(__file__).resolve().parents[1]
def pct(n,d):return float((Decimal(n)*100/Decimal(d)).quantize(Decimal('.01'),rounding=ROUND_HALF_UP)) if d else None
def check(expected,lesson,fi,values):
 actual=expected[lesson][fi]['result']['values']
 assert sorted(actual,key=str)==sorted(values,key=str),(lesson,fi,actual,values)
for c in json.loads((ROOT/'src/sqlBankingCourses.json').read_text()):
 expected=json.loads((ROOT/f"server/{c['id']}-expected.json").read_text())
 for fi,f in enumerate(c['fixtures']):
  rows={t['name']:[dict(zip(t['columns'],r)) for r in t['rows']] for t in f['tables']}
  def chk(n,v):check(expected,f"{c['id']}-{n:02}",fi,v)
  if c['datasetId']=='banking-fraud':
   tx=[t for t in rows['Transactions'] if '2026-03-01'<=t['TransTime']<'2026-04-01'];alerted={a['TransactionID'] for a in rows['FraudAlerts']};n=sum(t['TransactionID'] in alerted for t in tx)
   chk(31,[[len(tx),n,pct(n,len(tx))]])
   cases=[x for x in rows['FraudCases'] if x['Status']=='CLOSED' and x['Outcome'] in ['CONFIRMED','FALSE_POSITIVE']];n=sum(x['Outcome']=='FALSE_POSITIVE' for x in cases)
   chk(33,[[len(cases),n,pct(n,len(cases))]])
   chk(34,[[x['CustomerID'],sum(a['CustomerID']==x['CustomerID'] for a in rows['Accounts']),sum(d['CustomerID']==x['CustomerID'] for d in rows['Devices'])] for x in rows['Customers']])
  elif c['datasetId']=='banking-debt-collection':
   out=[]
   for i in rows['Installments']:
    paid=sum(p['PrincipalPaid']+p['InterestPaid'] for p in rows['Repayments'] if p['InstallmentID']==i['InstallmentID'] and p['PaidAt']<'2026-04-01');due=i['PrincipalDue']+i['InterestDue'];out.append([i['InstallmentID'],due,paid,max(due-paid,0)])
   chk(31,out)
   out=[]
   for p in rows['Repayments']:
    if p['PaidAt']>='2026-04-01':continue
    paid=p['PrincipalPaid']+p['InterestPaid'];attr=sum(r['RecoveredAmount'] for r in rows['RecoveryResults'] if r['RepaymentID']==p['RepaymentID'] and r['ResultStatus']=='SUCCESS' and r['ReportDate']<'2026-04-01');out.append([p['RepaymentID'],paid,attr,paid-attr])
   chk(36,out)
  else:
   sessions=[s for s in rows['LoginSessions'] if s['LoginStatus']=='SUCCESS' and '2026-03-01'<=s['StartedAt']<'2026-04-01'];chk(31,[[len({s['UserID'] for s in sessions}),len(sessions)]])
   tx=[t for t in rows['Transactions'] if t['Status']=='SUCCESS' and '2026-03-01'<=t['TransTime']<'2026-04-01'];n=sum(t['SessionID'] is None for t in tx);chk(39,[[len(tx),n,pct(n,len(tx))]])
   valid=[e for e in rows['AppEvents'] if e['EventStatus']=='SUCCESS' and '2026-03-01'<=e['EventTime']<'2026-04-01' and e['FeatureID'] is not None];completed={}
   for v in valid:
    if v['EventType']!='VIEW':continue
    if any(s['EventType']=='START' and s['SessionID']==v['SessionID'] and s['FeatureID']==v['FeatureID'] and s['EventTime']>v['EventTime'] and any(e['EventType']=='COMPLETE' and e['SessionID']==s['SessionID'] and e['FeatureID']==s['FeatureID'] and e['EventTime']>s['EventTime'] for e in valid) for s in valid):completed.setdefault(v['FeatureID'],set()).add(v['SessionID'])
   chk(35,[[k,len(v)] for k,v in completed.items()])
 print(c['subject']+': independent business audit passed on three fixtures')

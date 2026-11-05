"""Exercise the same educational grader used in the browser with answers and counterexamples."""
import json,contextlib,io,tempfile,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
lessons=json.loads((ROOT/'src/pythonBasicLessons.json').read_text())
scope={};exec((ROOT/'src/pythonBasicGrader.py').read_text(),scope);grade=scope['__basic_grade']
assert len(lessons)==len({l['id'] for l in lessons})==158
assert all(l['track']=='intro' for l in lessons[:8])
count=hardcoded=0
for l in lessons:
 results=grade(l['answer'],l)
 assert results and all(r['passed'] for r in results),(l['id'],[r for r in results if not r['passed']])
 count+=len(results)
 assert any(not r['passed'] for r in grade(l['starter'],l)),('Starter already passes',l['id'])
 if l.get('fixtures'):
  value=repr(l['tests'][0]['expected']);name=l['tests'][0]['expression'] if l['tests'][0]['expression'].isidentifier() else 'result';stub=name+' = '+value+'\nprint('+name+')'
  assert any(not r['passed'] for r in grade(stub,l)),('Hardcoded result accepted',l['id'])
  hardcoded+=1
# Valid solutions may process an input without copying the provided setup block.
l=next(l for l in lessons if l['id']=='py-basic-operators-01')
assert all(r['passed'] for r in grade('result = a + b\nprint(result)',l))
# Legitimate processing assignments must not be replaced by the input substitution.
l=next(l for l in lessons if l['id']=='py-basic-print-variables-06')
assert all(r['passed'] for r in grade('score = score + 5\nresult = score\nprint(result)',l))
# Actual assignment of None is not enough for the try/except exercise.
l=next(l for l in lessons if l['id']=='py-basic-errors-03')
assert any(not r['passed'] for r in grade('result = None\nprint(result)',l))
print(f'{len(lessons)} answers pass {count} checks; all starters rejected; {hardcoded} hardcoded-output counterexamples rejected.')

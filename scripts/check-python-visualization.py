"""Validate real Matplotlib artists and optionally render every reference chart."""
import argparse
import contextlib
import io
import json
import warnings
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

root=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--render',action='store_true')
args=parser.parse_args()
lessons=json.loads((root/'src/pythonVisualizationLessons.json').read_text())
tracks=list(dict.fromkeys(x['track'] for x in lessons))
assert len(lessons)==len({x['id'] for x in lessons})==100
assert [sum(x['track']==t for x in lessons) for t in tracks]==[10,10,12,8,10,10,12,10,10,8]
count=0
failures=[]
for lesson in lessons:
    plt.rcdefaults()
    plt.close('all')
    scope={}
    try:
        with warnings.catch_warnings(), contextlib.redirect_stdout(io.StringIO()):
            warnings.simplefilter('ignore',DeprecationWarning)
            exec(compile(lesson['answer'],lesson['id'],'exec'),scope)
        assert lesson['plotting'] and len(lesson['tests'])>=4
        for case in lesson['tests']:
            actual=json.loads(json.dumps(eval(case['expression'],scope),allow_nan=False))
            assert actual==case['expected'], (case['label'],actual)
            count+=1
        if args.render:
            path=root/'public'/lesson['expectedChart'].lstrip('/')
            path.parent.mkdir(parents=True,exist_ok=True)
            scope['fig'].savefig(path,dpi=110,bbox_inches='tight',facecolor='white')
        else:
            assert (root/'public'/lesson['expectedChart'].lstrip('/')).stat().st_size>1000
        # An empty chart or a chart with the right title but wrong data must not pass.
        plt.close('all')
        starter={}
        exec(lesson['starter'],starter)
        starter['ax'].set_title(lesson['title'])
        accepted=True
        for case in lesson['tests']:
            try:
                if eval(case['expression'],starter)!=case['expected']: accepted=False
            except Exception:
                accepted=False
        assert not accepted, 'Empty chart accepted'
    except Exception as error:
        failures.append((lesson['id'],repr(error)))
    finally:
        plt.close('all')
assert not failures, failures
print(f'100 chart answers pass {count} artist checks; blank-chart rejection passes; reference images verified.')

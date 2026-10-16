"""Validate the Python for Data Analyst curriculum (pandas, numpy, matplotlib, openpyxl)."""
import contextlib
import io
import json
import os
import tempfile
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

root = Path(__file__).resolve().parent.parent
lessons = json.loads((root / 'src/pythonDataAnalystLessons.json').read_text())
counts = [10, 8, 12, 12, 10, 8, 10, 12, 8, 8, 12, 12, 10, 10, 6, 12]
groups = list(dict.fromkeys(lesson['track'] for lesson in lessons))
assert len(lessons) == 160 and len(groups) == 16
assert [sum(lesson['track'] == group for lesson in lessons) for group in groups] == counts
assert len({lesson['id'] for lesson in lessons}) == 160
results = {}
with tempfile.TemporaryDirectory() as folder:
    os.chdir(folder)
    for lesson in lessons:
        scope = {}
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(lesson['answer'], lesson['id'], 'exec'), scope)
        assert lesson['tests'], lesson['id']
        for case in lesson['tests']:
            actual = json.loads(json.dumps(eval(case['expression'], scope), allow_nan=False))
            assert actual == case['expected'], (lesson['id'], case['label'], actual, case['expected'])
        results[lesson['id']] = scope['result']
        # The unfinished starter must not be accepted by the exercise grader.
        starter = {}
        with contextlib.redirect_stdout(io.StringIO()):
            exec(lesson['starter'], starter)
        assert starter['result'] != lesson['tests'][0]['expected'], lesson['id']
        plt.close('all')
# Independent business checks: 10 completed orders, five customers, one row per order.
assert results['py-da-metrics-01'] == 3880
assert results['py-da-metrics-02'] == 1255
assert results['py-da-metrics-03'] == 32.35
assert results['py-da-metrics-04'] == 388
assert results['py-da-metrics-07'] == 60
assert results['py-da-metrics-08'] == 100
assert results['py-da-business-06'] == {'cohort_size': 2, 'retained': 1, 'retention_pct': 50}
assert results['py-da-cleaning-04'] == ['0901234567', '0901234568', '0901234568', '0901234569', '', '']
assert results['py-da-cleaning-05'] == ['C5']
assert results['py-da-cleaning-07'] == ['C2']
assert results['py-da-merge-11'] == 'khóa khách trùng'
print(f'{len(lessons)} answers pass all test cases; KPI, cleaning and merge checks pass.')

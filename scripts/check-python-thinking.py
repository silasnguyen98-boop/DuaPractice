"""Validate reference answers, boundary cases, nonmutation and unfinished starters."""
import ast
import contextlib
import copy
import io
import json
from pathlib import Path

lessons = json.loads((Path(__file__).resolve().parent.parent / 'src/pythonThinkingLessons.json').read_text())
expected_counts = [10, 12, 12, 6, 12, 12, 8, 8, 12, 8, 8, 8, 6, 8, 6, 14]
tracks = list(dict.fromkeys(lesson['track'] for lesson in lessons))
assert len(lessons) == len({lesson['id'] for lesson in lessons}) == 150
assert [sum(x['track'] == t for x in lessons) for t in tracks] == expected_counts
count = 0
for lesson in lessons:
    scope, starter = {}, {}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(lesson['answer'], scope)
        exec(lesson['starter'], starter)
    assert len(lesson['tests']) >= 3, lesson['id']
    starter_passes = []
    for case in lesson['tests']:
        data = ast.literal_eval(ast.parse(case['expression'], mode='eval').body.args[0])
        before = copy.deepcopy(data)
        actual = json.loads(json.dumps(scope['solve'](data), allow_nan=False))
        assert actual == case['expected'], (lesson['id'], data, actual, case['expected'])
        assert data == before, ('Input mutated', lesson['id'], data, before)
        starter_passes.append(starter['solve'](data) == case['expected'])
        count += 1
    assert not all(starter_passes), ('Starter accepted', lesson['id'])
print(f'150 answers pass {count} cases; 16 group counts, nonmutation and starter rejection pass.')

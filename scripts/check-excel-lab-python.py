"""Run with pandas and openpyxl installed; execute each authored answer on real XLSX files."""
from pathlib import Path
import json, sys, tempfile, os, math
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'public/excel-labs'))
import runtime
course = json.loads((root / 'server/python-excel-lab.json').read_text())
def same(a, b):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return math.isclose(a, b, rel_tol=1e-7, abs_tol=1e-7)
    if type(a) != type(b): return False
    if isinstance(a, dict): return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    if isinstance(a, list): return len(a) == len(b) and all(same(x,y) for x,y in zip(a,b))
    return a == b
count = 0
for module in course['modules']:
    for lesson in module['lessons']:
        for exercise in lesson['exercises']:
            with tempfile.TemporaryDirectory(prefix='dua-excel-check-') as tmp:
                os.chdir(tmp)
                actual = runtime.execute_exercise(exercise['solution'], course['workbook'])
                assert same(actual, exercise['expected']), exercise['id']
                if actual['artifact'] is not None:
                    assert Path('report.xlsx').read_bytes()[:2] == b'PK'
                count += 1
os.chdir(root)
print(f'PASS: {count} Python exercises, real pandas/openpyxl, workbook contents and formatting verified.')

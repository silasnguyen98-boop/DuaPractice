"""Local educational grader: fresh scopes, varied inputs and explicit syntax requirements."""
import ast as _basic_ast
import contextlib as _basic_context
import io as _basic_io
import json as _basic_json
import os as _basic_os
import tempfile as _basic_temp


def _basic_normal(value):
    if isinstance(value, tuple):
        return [_basic_normal(x) for x in value]
    if isinstance(value, list):
        return [_basic_normal(x) for x in value]
    if isinstance(value, dict):
        return {str(k): _basic_normal(v) for k, v in value.items()}
    if isinstance(value, float) and value.is_integer():
        return int(value)
    return value


def _basic_equal(a, b):
    return _basic_json.dumps(_basic_normal(a), sort_keys=True, ensure_ascii=False) == _basic_json.dumps(_basic_normal(b), sort_keys=True, ensure_ascii=False)


def _basic_run(code, setup='', bindings=None, stdin=None):
    scope = {'__name__': '__main__'}
    bindings = bindings or {}
    if setup:
        exec(compile(setup, 'inputs.py', 'exec'), scope)
    inputs = {name: scope[name] for name in bindings if name in scope}
    tree = _basic_ast.parse(code, filename='analysis.py')
    seen = set()
    # Only replace provided initialization statements, never computed processing.
    for node in tree.body:
        if isinstance(node, _basic_ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], _basic_ast.Name):
            name = node.targets[0].id
            if name in bindings and name not in seen:
                seen.add(name)
                literal = False
                try:
                    _basic_ast.literal_eval(node.value)
                    literal = True
                except (ValueError, TypeError):
                    pass
                if literal or _basic_ast.dump(node.value) == bindings[name]:
                    node.value = _basic_ast.Subscript(value=_basic_ast.Name(id='__basic_inputs', ctx=_basic_ast.Load()), slice=_basic_ast.Constant(name), ctx=_basic_ast.Load())
    # Tuple initialization is also input; computed swaps such as a,b=b,a remain processing.
    for node in tree.body:
        if isinstance(node, _basic_ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], (_basic_ast.Tuple, _basic_ast.List)):
            names = [n.id for n in node.targets[0].elts if isinstance(n, _basic_ast.Name)]
            if len(names) == len(node.targets[0].elts) and names and all(n in bindings for n in names):
                try:
                    _basic_ast.literal_eval(node.value)
                except (ValueError, TypeError):
                    continue
                node.value = _basic_ast.Tuple(elts=[_basic_ast.Subscript(value=_basic_ast.Name(id='__basic_inputs', ctx=_basic_ast.Load()), slice=_basic_ast.Constant(n), ctx=_basic_ast.Load()) for n in names], ctx=_basic_ast.Load())
    scope['__basic_inputs'] = inputs
    incoming = iter(stdin or [])
    scope['input'] = lambda prompt='': next(incoming, '')
    out = _basic_io.StringIO()
    old_directory = _basic_os.getcwd()
    with _basic_temp.TemporaryDirectory() as directory:
        try:
            _basic_os.chdir(directory)
            with _basic_context.redirect_stdout(out), _basic_context.redirect_stderr(out):
                exec(compile(_basic_ast.fix_missing_locations(tree), 'analysis.py', 'exec'), scope)
            scope['__basic_stdout'] = out.getvalue()
            return scope
        finally:
            _basic_os.chdir(old_directory)


def __basic_grade(code, config):
    results = []
    try:
        tree = _basic_ast.parse(code, filename='analysis.py')
        nodes = list(_basic_ast.walk(tree))
    except SyntaxError as error:
        return [{'label': 'Cú pháp Python', 'passed': False, 'error': str(error)}]
    syntax = {
        'print': (lambda: any(isinstance(n, _basic_ast.Call) and isinstance(n.func, _basic_ast.Name) and n.func.id == 'print' for n in nodes), 'Dùng print(...) để hiển thị kết quả như đề yêu cầu.'),
        'for': (lambda: any(isinstance(n, _basic_ast.For) for n in nodes), 'Bài này yêu cầu dùng vòng lặp for.'),
        'while': (lambda: any(isinstance(n, _basic_ast.While) for n in nodes), 'Bài này yêu cầu dùng vòng lặp while.'),
        'try': (lambda: any(isinstance(n, _basic_ast.Try) for n in nodes), 'Bài này yêu cầu dùng try/except để xử lý lỗi.'),
        'finally': (lambda: any(isinstance(n, _basic_ast.Try) and n.finalbody for n in nodes), 'Thêm finally để phần kết thúc luôn được thực hiện.'),
        'comprehension': (lambda: any(isinstance(n, (_basic_ast.ListComp, _basic_ast.DictComp, _basic_ast.SetComp, _basic_ast.GeneratorExp)) for n in nodes), 'Bài này yêu cầu viết comprehension hoặc generator expression theo đề.'),
        'open': (lambda: any(isinstance(n, _basic_ast.Call) and isinstance(n.func, _basic_ast.Name) and n.func.id == 'open' for n in nodes), 'Bài này cần thực sự mở và đọc/ghi tệp bằng open(...).'),
    }
    for name in config.get('requiredSyntax', []):
        check, message = syntax[name]
        passed = bool(check())
        results.append({'label': 'Kỹ năng: ' + name, 'passed': passed, **({} if passed else {'error': message})})
    fixtures = [{'label': 'Dữ liệu trong đề', 'setup': config.get('inputSetup', ''), 'stdin': config.get('stdin', []), 'tests': config['tests']}]
    fixtures += config.get('fixtures', [])
    for fixture in fixtures:
        try:
            scope = _basic_run(code, fixture.get('setup', ''), config.get('inputBindings', {}), fixture.get('stdin', []))
            cases = fixture.get('tests', [{'expression': 'result', 'expected': fixture.get('expected'), 'label': 'Kết quả'}])
            for case in cases:
                try:
                    actual = eval(case['expression'], scope)
                    passed = _basic_equal(actual, case['expected'])
                    message = 'Kết quả chưa khớp. Thử chạy lại theo các biến đầu vào, thay vì nhập sẵn kết quả mẫu.'
                    if fixture is fixtures[0]:
                        def short(value):
                            text = _basic_json.dumps(_basic_normal(value), ensure_ascii=False)
                            return text[:160] + ('…' if len(text) > 160 else '')
                        message = 'Mong đợi: ' + short(case['expected']) + '. Bạn trả về: ' + short(actual) + '.'
                    results.append({'label': fixture['label'] + ' · ' + case.get('label', 'Kết quả'), 'passed': passed, **({} if passed else {'error': message})})
                except Exception as error:
                    results.append({'label': fixture['label'] + ' · ' + case.get('label', 'Kết quả'), 'passed': False, 'error': type(error).__name__ + ': ' + str(error)})
            first_expression = config['tests'][0]['expression']
            if first_expression != '__basic_stdout' and first_expression in scope:
                rendered = str(scope[first_expression]).rstrip('\n')
                displayed = scope['__basic_stdout'].rstrip('\n')
                matches = displayed == rendered or displayed.endswith('\n' + rendered)
                results.append({'label': fixture['label'] + ' · Hiển thị kết quả', 'passed': matches, **({} if matches else {'error': 'Giá trị đã tính cần được hiển thị bằng print(...). Kiểm tra bạn đang in đúng biến kết quả.'})})
        except Exception as error:
            results.append({'label': fixture['label'], 'passed': False, 'error': type(error).__name__ + ': ' + str(error)})
    return results

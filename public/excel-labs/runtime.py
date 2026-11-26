"""Workbook sandbox helpers shared by the browser worker and curriculum checks."""
import json, math, re, os
import pandas as pd
import numpy as np
from openpyxl import Workbook, load_workbook
from openpyxl.utils.cell import range_boundaries
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.workbook.defined_name import DefinedName

def prepare_workbook(spec):
    wb = Workbook()
    wb.remove(wb.active)
    for sheet in spec['sheets']:
        ws = wb.create_sheet(sheet['name'])
        for row in sheet['rows']:
            ws.append(row)
        table = Table(displayName=sheet['name'], ref=ws.dimensions)
        table.tableStyleInfo = TableStyleInfo(name='TableStyleMedium4', showRowStripes=True)
        ws.add_table(table)
    for name, value in spec.get('names', {}).items():
        wb.defined_names.add(DefinedName(name, attr_text=str(value)))
    wb.save('sales.xlsx')
    sales = pd.read_excel('sales.xlsx', sheet_name='Sales')
    for month, filename in [(1, 'jan.xlsx'), (2, 'feb.xlsx')]:
        sales[pd.to_datetime(sales['Date']).dt.month.eq(month)].to_excel(filename, sheet_name='Sales', index=False)

def xl(reference, headers=False):
    table = re.fullmatch(r'(\w+)\[([^\]]+)\]', reference)
    if table:
        sheet, column = table.groups()
        frame = pd.read_excel('sales.xlsx', sheet_name=sheet)
        if column == '#All':
            return frame if headers else pd.DataFrame([list(frame.columns)] + frame.values.tolist())
        if column not in frame.columns:
            raise ValueError('Không có cột ' + column)
        frame = frame[[column]]
        return frame if headers else frame.set_axis([0], axis=1)
    if '!' not in reference:
        raise ValueError('Dùng Table[column], Table[#All] hoặc Sheet!A1:B5.')
    sheet, address = reference.split('!', 1)
    wb = load_workbook('sales.xlsx', data_only=True)
    ws = wb[sheet.strip("'")]
    c1, r1, c2, r2 = range_boundaries(address.replace('$', ''))
    if (c2 - c1 + 1) * (r2 - r1 + 1) > 20000:
        raise ValueError('Vùng dữ liệu quá lớn.')
    rows = [[ws.cell(r, c).value for c in range(c1, c2 + 1)] for r in range(r1, r2 + 1)]
    return pd.DataFrame(rows[1:], columns=rows[0]) if headers else pd.DataFrame(rows)

def normalize(value):
    if isinstance(value, pd.DataFrame):
        return {'columns': [str(c) for c in value.columns], 'rows': normalize(value.values.tolist())}
    if isinstance(value, pd.Series):
        return normalize(value.tolist())
    if isinstance(value, dict):
        return {str(k): normalize(v) for k, v in value.items()}
    if isinstance(value, (list, tuple, np.ndarray)):
        return [normalize(x) for x in value]
    if isinstance(value, np.generic):
        return normalize(value.item())
    if isinstance(value, (pd.Timestamp,)):
        return value.isoformat()
    if value is None or value is pd.NA or value is pd.NaT:
        return None
    if isinstance(value, float) and not math.isfinite(value):
        return None
    if isinstance(value, (str, bool, int, float)):
        return value
    return str(value)

def artifact_manifest():
    if not os.path.isfile('report.xlsx'):
        return None
    wb = load_workbook('report.xlsx', data_only=False)
    return {ws.title: {'rows': normalize(list(ws.values)), 'freeze': ws.freeze_panes, 'filter': ws.auto_filter.ref} for ws in wb}

def execute_exercise(code, spec):
    prepare_workbook(spec)
    scope = {'pd': pd, 'np': np, 'load_workbook': load_workbook, 'xl': xl, '__builtins__': __builtins__}
    exec(compile(code, '<exercise>', 'exec'), scope)
    if 'result' not in scope or scope['result'] is None:
        raise ValueError('Gán kết quả vào biến result trước khi kiểm tra.')
    return {'value': normalize(scope['result']), 'artifact': artifact_manifest()}

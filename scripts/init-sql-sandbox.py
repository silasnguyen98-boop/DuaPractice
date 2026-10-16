"""Create local SQL sandbox credentials without printing or replacing existing secrets."""
from pathlib import Path
import secrets
path=Path(__file__).resolve().parent.parent/'.env.sql.local'
if path.exists():
    print('.env.sql.local already exists; kept existing configuration.')
else:
    path.write_text('MSSQL_SA_PASSWORD=DUA!'+secrets.token_hex(24)+'\nSQL_SANDBOX_HOST=sqlsandbox\nSQL_SANDBOX_PORT=1433\n')
    path.chmod(0o600)
    print('Created private .env.sql.local for the SQL Server sandbox.')

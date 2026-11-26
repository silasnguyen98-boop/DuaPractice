import './SqlEnginePicker.css'

export type SqlEngine = 'sqlite' | 'sqlserver' | 'mysql'
export const sqlEngineNames: Record<SqlEngine, string> = {
  sqlite: 'SQLite', sqlserver: 'SQL Server', mysql: 'MySQL',
}

export default function SqlEnginePicker({engine, onChange, disabled=false}: {
  engine: SqlEngine
  onChange: (next: SqlEngine) => void
  disabled?: boolean
}) {
  return <select className="sql-engine-picker" aria-label="Hệ SQL" value={engine} disabled={disabled} onChange={event => onChange(event.currentTarget.value as SqlEngine)}>
    {(Object.keys(sqlEngineNames) as SqlEngine[]).map(id => (
      <option key={id} value={id}>{sqlEngineNames[id]}</option>
    ))}
  </select>
}

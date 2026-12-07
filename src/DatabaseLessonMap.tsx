import {useState} from 'react'
import type {LessonMap} from './databaseFoundationsVisualGuide'

const amount = new Intl.NumberFormat('vi-VN')

export function DatabaseBars({bars, unit}: Pick<Extract<LessonMap,{kind:'bars'}>,'bars'|'unit'>) {
  const maximum = Math.max(...bars.map(bar => bar.value), 1)
  return <ul className="database-map-bars">
    {bars.map(({label,value,note}, index) => <li key={index}>
      <div><strong>{label}</strong><span>{amount.format(value)} {unit}</span></div>
      <div className="database-map-bar-track" aria-hidden="true">
        <span style={{width:`${value / maximum * 100}%`}}/>
      </div>
      {note && <p>{note}</p>}
    </li>)}
  </ul>
}

export function DatabaseDashboard({metric, items}: {metric: string; items: {label: string; amount: number}[]}) {
  const total = items.reduce((sum, item) => sum + item.amount, 0)
  return <div className="database-dashboard-demo">
    <div className="database-dashboard-total"><span>{metric}</span><strong>{amount.format(total)} ₫</strong></div>
    <DatabaseBars unit="₫" bars={items.map(({label,amount: value}) => ({label,value,note:''}))}/>
  </div>
}

function Scenario({scenarios}: {scenarios: Extract<LessonMap,{kind:'scenario'}>['scenarios']}) {
  const [selected, setSelected] = useState(0)
  const current = scenarios[selected]
  return <>
    <div className="database-scenario-options" role="group" aria-label="Chọn tình huống">
      {scenarios.map(({label}, index) => <button key={index} type="button" aria-pressed={index === selected}
        onClick={() => setSelected(index)}>{label}</button>)}
    </div>
    <div className="database-scenario-result" aria-live="polite">
      <strong>{current.result}</strong>
      <p>{current.explanation}</p>
    </div>
  </>
}

export default function DatabaseLessonMap({map}: {map: LessonMap}) {
  return <figure className={`database-map database-map-${map.kind}`}>
    <figcaption>{map.title}</figcaption>

    {map.kind === 'flow' && <ol className="database-map-flow">
      {map.items.map(({label,note}, index) => <li key={index}>
        <span className="database-map-index">{index + 1}</span>
        <div><strong>{label}</strong><p>{note}</p></div>
      </li>)}
    </ol>}

    {map.kind === 'routes' && <div className="database-map-routes">
      {map.routes.map(({label,stops}, index) => <div key={index}>
        <strong>{label}</strong>
        <ol>{stops.map((stop, stopIndex) => <li key={stopIndex}>{stop}</li>)}</ol>
      </div>)}
    </div>}

    {map.kind === 'scenario' && <Scenario scenarios={map.scenarios}/>}

    {map.kind === 'bars' && <DatabaseBars bars={map.bars} unit={map.unit}/>}

    {map.kind === 'model' && <div className="database-map-model">
      <div className="database-model-center"><strong>{map.center.label}</strong><p>{map.center.note}</p></div>
      <ul>{map.branches.map(({label,note}, index) => <li key={index}>
        <strong>{label}</strong><p>{note}</p>
      </li>)}</ul>
    </div>}
  </figure>
}

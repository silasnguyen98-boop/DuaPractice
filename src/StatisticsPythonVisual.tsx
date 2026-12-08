import {useId, useState, type ReactNode} from 'react'
import {mean, normalCdf} from './statisticsMath'
import {experimentSize, sampleExperiment, sampleOrderAmounts, sampleShipping, sampleSurvey} from './statisticsPythonData'
import './StatisticsPythonVisual.css'

const whole = new Intl.NumberFormat('vi-VN')
const decimal = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 2})
const percent = (value: number) => `${decimal.format(value * 100)}%`
const signed = (value: number) => value > 0 ? `+${decimal.format(value)}` : decimal.format(value)
const position = (value: number, low: number, high: number) => `${100 * (value - low) / (high - low)}%`

const [groupA, groupB] = sampleExperiment
const rateA = groupA.buyers / groupA.people
const rateB = groupB.buyers / groupB.people
const delta = (rateB - rateA) * 100
const purchaseTotal = groupA.buyers + groupB.buyers
const pooledRate = purchaseTotal / experimentSize
const feb = sampleOrderAmounts[1]
const responses = sampleSurvey.reduce((total,{respondents}) => total + respondents,0)
const satisfactionRate = sampleSurvey.reduce((sum,{satisfied}) => sum + satisfied,0) / responses

type Mark = {value: number; label: string; kind: 'benchmark' | 'estimate' | 'alternate'}

function Visual({title, children}: {title: string; children: ReactNode}) {
  const id = useId()
  return <figure className="statpy-visual" aria-labelledby={id}>
    <figcaption id={id}>{title}</figcaption>
    {children}
  </figure>
}

function Choices({label, values, selected, onChange}: {
  label: string; values: string[]; selected: number; onChange: (index: number) => void
}) {
  return <div className="statpy-viz-choices" role="group" aria-label={label}>
    {values.map((value, index) => <button type="button" key={value} aria-pressed={selected === index}
      onClick={() => onChange(index)}>{value}</button>)}
  </div>
}

function Bars({rows, max, unit}: {
  rows: {label: string; value: number; display: string; detail?: string}[]
  max: number; unit?: string
}) {
  return <div className="statpy-viz-bars">
    <ul>{rows.map(({label,value,display,detail}) => <li key={label}>
      <div className="statpy-viz-bar-label"><strong>{label}</strong><span>{display}</span></div>
      <div className="statpy-viz-bar-track" aria-hidden="true"><span style={{width: position(value, 0, max)}}/></div>
      {detail && <small>{detail}</small>}
    </li>)}</ul>
    {unit && <small className="statpy-viz-axis-label">{unit}</small>}
  </div>
}

function Scale({ticks, unit, children}: {ticks: number[]; unit: string; children: ReactNode}) {
  return <div className="statpy-viz-scale" aria-hidden="true">
    <div className="statpy-viz-track">{children}</div>
    <div className="statpy-viz-ticks">{ticks.map(tick => <span key={tick}>{decimal.format(tick)}</span>)}</div>
    <small className="statpy-viz-axis-label">{unit}</small>
  </div>
}

function Marks({marks, low, high}: {marks: Mark[]; low: number; high: number}) {
  return marks.map(({kind,label,value}) => <span key={label} className="statpy-viz-marker" data-kind={kind}
    style={{left:position(value, low, high)}}/>)
}

function Legend({marks, suffix = ''}: {marks: Mark[]; suffix?: string}) {
  return <ul className="statpy-viz-legend" aria-live="polite">
    {marks.map(({kind,label,value}) => <li key={label}>
      <span className="statpy-viz-key" data-kind={kind} aria-hidden="true"/>
      {label} <strong>{decimal.format(value)}{suffix}</strong>
    </li>)}
  </ul>
}

function Dots({values, min, max, outer}: {values: number[]; min: number; max: number; outer?: number}) {
  return values.map((value, index) => <span key={index} className="statpy-viz-dot" data-outer={outer !== undefined && value > outer}
    title={decimal.format(value)} style={{
      left:position(value,min,max),
      bottom:`${10 + 11 * values.slice(0,index).filter(previous => previous === value).length}px`,
    }}/>)
}

function Interval({low, high, ticks, marks, estimate, unit, resultUnit}: {
  low: number; high: number; ticks: number[]; marks: Mark[]; estimate: number; unit: string; resultUnit: string
}) {
  const start = ticks[0], end = ticks[ticks.length - 1]
  return <>
    <Scale ticks={ticks} unit={unit}>
      <Marks marks={marks} low={start} high={end}/>
      <span className="statpy-viz-range" style={{left:position(low,start,end),width:position(high-low,0,end-start)}}/>
      <span className="statpy-viz-dot statpy-viz-interval-point" style={{left:position(estimate,start,end)}}/>
    </Scale>
    <p className="statpy-viz-result" aria-live="polite">Khoảng 95% <strong>{decimal.format(low)} đến {decimal.format(high)}{resultUnit}</strong></p>
  </>
}

function NullDistribution() {
  const se = 100 * Math.sqrt(pooledRate * (1 - pooledRate) * (1 / groupA.people + 1 / groupB.people))
  const tail = 2 * (1 - normalCdf(delta / se))
  const bounds = 2 * delta
  const bins = Array.from({length:80}, (_, index) => {
    const x = -bounds + (2 * index + 1) * bounds / 80
    return {height:Math.exp(-0.5 * (x / se) ** 2), extreme:Math.abs(x) >= delta}
  })
  return <Visual title="Nếu A và B thực sự có cùng tỷ lệ mua">
    <div className="statpy-viz-bell" aria-hidden="true">{bins.map(({height,extreme}, index) =>
      <span key={index} data-extreme={extreme} style={{height:`${height * 100}%`}}/>)}</div>
    <div className="statpy-viz-ticks" aria-hidden="true">{[-bounds,-delta,0,delta,bounds].map(tick =>
      <span key={tick}>{signed(tick)}</span>)}</div>
    <small className="statpy-viz-axis-label">Chênh lệch tỷ lệ mua B − A (điểm phần trăm)</small>
    <p className="statpy-viz-result">Hai vùng màu cam là các mức chênh từ <strong>±{decimal.format(delta)} điểm phần trăm</strong> trở ra. Tổng xác suất xấp xỉ <strong>{percent(tail)}</strong>.</p>
  </Visual>
}

function Regression() {
  const points = [[1,3],[2,4],[3,8]]
  const aspect = 2.4
  const start = {x:0.1,y:0.25}
  const width = 0.8, rise = 0.5
  const lineLength = Math.hypot(width, rise / aspect)
  const rotation = Math.atan2(-rise / aspect, width) * 180 / Math.PI
  return <Visual title="Mỗi chấm là một ngày bán hàng">
    <small>Doanh thu (triệu đồng)</small>
    <div className="statpy-viz-scatter" role="img" aria-label="Chi quảng cáo và doanh thu lần lượt là 1 và 3, 2 và 4, 3 và 8 triệu đồng. Đường ước tính tăng 2,5 triệu doanh thu khi chi thêm một triệu.">
      <span className="statpy-viz-fit" style={{left:`${start.x*100}%`,bottom:`${start.y*100}%`,
        width:`${lineLength*100}%`,transform:`rotate(${rotation}deg)`}}/>
      {points.map(([x,y]) => <span key={x} className="statpy-viz-dot"
        style={{left:position(x,0.75,3.25),bottom:position(y,0,10)}}><b>{y}</b></span>)}
    </div>
    <div className="statpy-viz-scatter-ticks" aria-hidden="true">{points.map(([x]) => <span key={x}>{x}</span>)}</div>
    <small className="statpy-viz-axis-label">Chi quảng cáo (triệu đồng)</small>
    <p className="statpy-viz-result">Đường ước tính dốc lên <strong>2,5 triệu đồng</strong> doanh thu trên mỗi triệu đồng quảng cáo.</p>
  </Visual>
}

function std(values: number[]) {
  const avg = mean(values)
  return Math.sqrt(values.reduce((sum,value) => sum + (value - avg) ** 2, 0) / (values.length - 1))
}

function quartiles(values: number[]) {
  const sorted = [...values].sort((a,b) => a-b)
  return [0.25,0.75].map(q => {
    const index = (sorted.length-1)*q
    const lower = Math.floor(index), upper = Math.ceil(index)
    return sorted[lower] + (index-lower)*(sorted[upper]-sorted[lower])
  })
}

export default function StatisticsPythonVisual({lessonId}: {lessonId: string}) {
  const [choice, setChoice] = useState(0)
  switch (lessonId) {
    case 'statistics-python-01': {
      const ratio = sampleSurvey.reduce((sum,{respondents,satisfied}) =>
        sum + satisfied / respondents * (choice ? 1 / sampleSurvey.length : respondents / responses), 0)
      return <Visual title="62% đến từ những ai?">
        <Bars rows={sampleSurvey.map(({channel,respondents,satisfied}) => ({
          label:channel, value:satisfied/respondents, display:percent(satisfied/respondents), detail:`${satisfied} trên ${respondents} người hài lòng`,
        }))} max={1} unit="Tỷ lệ hài lòng, thang từ 0% đến 100%"/>
        <Choices label="Cách gộp hai kênh" values={['Theo 500 phản hồi','Mỗi kênh chiếm một nửa']} selected={choice} onChange={setChoice}/>
        <p className="statpy-viz-result" aria-live="polite">Tỷ lệ sau khi gộp <strong>{percent(ratio)}</strong></p>
      </Visual>
    }
    case 'statistics-python-02': {
      const amounts = choice ? feb.slice(0,-1) : feb
      const median = (amounts[Math.floor((amounts.length - 1)/2)] + amounts[Math.floor(amounts.length/2)]) / 2
      const marks: Mark[] = [
        {value:mean(amounts),label:'Trung bình',kind:'alternate'},
        {value:median,label:'Trung vị',kind:'estimate'},
      ]
      return <Visual title="Đơn 400 nghìn kéo trung bình đi bao xa?">
        <Choices label="Đơn lớn nhất tháng 2" values={['Giữ đơn 400 nghìn','Tạm bỏ đơn này']} selected={choice} onChange={setChoice}/>
        <Scale ticks={[0,100,200,300,400]} unit="Giá trị đơn (nghìn đồng). Mỗi chấm là một đơn.">
          <Marks marks={marks} low={0} high={400}/>
          <Dots values={amounts} min={0} max={400} outer={150}/>
        </Scale>
        <Legend marks={marks} suffix=" nghìn"/>
      </Visual>
    }
    case 'statistics-python-03': {
      const spread = sampleOrderAmounts.map(amounts => {
        const [q1,q3] = quartiles(amounts)
        return choice ? q3-q1 : std(amounts)
      })
      return <Visual title="Tháng nào có tiền đơn dao động hơn?">
        <Choices label="Cách đo độ biến động" values={['Độ lệch chuẩn','Độ rộng nửa giữa (IQR)']} selected={choice} onChange={setChoice}/>
        <Bars rows={spread.map((value,index) => ({
          label:`Tháng ${index+1}`,value,display:`${decimal.format(value)} nghìn`,
        }))} max={150} unit="Cùng thang đo từ 0 đến 150 nghìn đồng"/>
        <p className="statpy-viz-result" aria-live="polite">{choice
          ? 'IQR nhìn vào nửa giữa của các đơn. Chênh lệch giữa hai tháng chỉ còn 10 nghìn.'
          : 'Đơn 400 nghìn nằm xa các đơn còn lại, nên độ lệch chuẩn tháng 2 lớn hơn.'}</p>
      </Visual>
    }
    case 'statistics-python-04': {
      const [q1,q3] = quartiles(feb)
      const cutoff = q3 + 1.5*(q3-q1)
      const marks: Mark[] = [{value:cutoff,label:'Ngưỡng cần kiểm tra',kind:'benchmark'}]
      return <Visual title="Đơn nào vượt ngưỡng cần kiểm tra?">
        <Scale ticks={[0,100,200,300,400]} unit="Giá trị đơn (nghìn đồng)">
          <Marks marks={marks} low={0} high={400}/>
          <Dots values={feb} min={0} max={400} outer={cutoff}/>
        </Scale>
        <Legend marks={marks} suffix=" nghìn"/>
        <p className="statpy-viz-result">Đơn <strong>400 nghìn</strong> vượt ngưỡng. Tra lại chứng từ trước khi sửa hoặc loại.</p>
      </Visual>
    }
    case 'statistics-python-05': {
      const boughtAfterViewing = sampleShipping.buyers/sampleShipping.viewers
      const viewedAmongBuyers = sampleShipping.buyers/purchaseTotal
      return <Visual title="Cùng đếm 120 người, chia cho nhóm nào?">
        <Bars rows={[
          {label:'Trong nhóm xem phí, bao nhiêu người mua?',value:boughtAfterViewing,display:percent(boughtAfterViewing),detail:`${sampleShipping.buyers} trên ${whole.format(sampleShipping.viewers)} người đã xem phí`},
          {label:'Trong nhóm mua, bao nhiêu người xem phí?',value:viewedAmongBuyers,display:percent(viewedAmongBuyers),detail:`${sampleShipping.buyers} trên ${whole.format(purchaseTotal)} người đã mua`},
        ]} max={1} unit="Tỷ lệ trong từng nhóm, thang từ 0% đến 100%"/>
      </Visual>
    }
    case 'statistics-python-06': {
      const n = responses * (choice ? 4 : 1)
      const margin = 1.96 * Math.sqrt(satisfactionRate*(1-satisfactionRate)/n) * 100
      const estimate = satisfactionRate*100
      return <Visual title="Thêm phản hồi thì khoảng ước tính thay đổi ra sao?">
        <Choices label="Cỡ mẫu khảo sát" values={['500 người','2.000 người']} selected={choice} onChange={setChoice}/>
        <Interval low={estimate-margin} high={estimate+margin} estimate={estimate}
          ticks={[56,58,60,62,64,66,68]} unit="Tỷ lệ hài lòng (%)" resultUnit="%" marks={[]}/>
        <small>Chấm ở 62%. Mô phỏng giữ tỷ lệ trong mẫu và thay số người trả lời.</small>
      </Visual>
    }
    case 'statistics-python-07': return <NullDistribution/>
    case 'statistics-python-08': {
      const website = sampleSurvey[0]
      const expected = website.respondents*satisfactionRate
      return <Visual title="Bài này so số ngày giao và số người hài lòng">
        <Choices label="Chọn câu hỏi cần so" values={['Thời gian giao (ANOVA)', 'Số người hài lòng (Chi-square)']} selected={choice} onChange={setChoice}/>
        {choice ? <>
          <Bars rows={[
            {label:'Số khách website hài lòng thực tế',value:website.satisfied,display:`${website.satisfied} người`},
            {label:'Số kỳ vọng nếu hai kênh có cùng tỷ lệ',value:expected,display:`${decimal.format(expected)} người`},
          ]} max={website.respondents} unit="Số người hài lòng trên 400 khách website đã trả lời"/>
          <p className="statpy-viz-result" aria-live="polite">Chênh 12 người ở riêng ô Website. Chi-square xét mức chênh ở tất cả các ô.</p>
        </> : <>
          <div className="statpy-viz-dot-rows">
            {[[1,2],[3,4],[5,6]].map((values,index) => <div key={values[0]} className="statpy-viz-dot-row">
              <strong>Nhóm {index+1}</strong><div className="statpy-viz-track" role="img" aria-label={`Hai đơn giao trong ${values[0]} và ${values[1]} ngày`}>
                <Dots values={values} min={0} max={7}/>
              </div>
            </div>)}
            <div className="statpy-viz-ticks" aria-hidden="true">{[0,1,2,3,4,5,6,7].map(tick => <span key={tick}>{tick}</span>)}</div>
          </div>
          <small className="statpy-viz-axis-label">Thời gian giao (ngày)</small>
          <p className="statpy-viz-result" aria-live="polite">Mỗi nhóm chỉ dao động 1 ngày. Trung bình hai nhóm kề nhau chênh 2 ngày.</p>
        </>}
      </Visual>
    }
    case 'statistics-python-09': return <Regression/>
    case 'statistics-python-10': {
      const n = groupA.people * (choice ? 4 : 1)
      const margin = 1.96 * Math.sqrt(rateA*(1-rateA)/n + rateB*(1-rateB)/n) * 100
      const marks: Mark[] = [{value:2,label:'Mức tăng cần đạt',kind:'benchmark'}]
      return <Visual title="B có tăng đủ 2 điểm phần trăm không?">
        <Choices label="Số người trong mỗi nhóm" values={['2.000 người mỗi nhóm','Giả sử 8.000 người mỗi nhóm']} selected={choice} onChange={setChoice}/>
        <Interval low={delta-margin} high={delta+margin} estimate={delta} ticks={[-1,0,1,2,3,4]}
          unit="Chênh lệch B − A (điểm phần trăm)" resultUnit=" điểm phần trăm" marks={marks}/>
        <Legend marks={marks} suffix=" điểm phần trăm"/>
        <small>Chấm ở +1,8 điểm phần trăm. Kịch bản 8.000 người giữ nguyên tỷ lệ A và B để so độ rộng của khoảng.</small>
      </Visual>
    }
    case 'statistics-python-11':
      return <Visual title="So chung hay so cùng loại ngày?">
        <Bars rows={[
          {label:'Gộp tất cả ngày',value:7,display:'+7 triệu'},
          {label:'Chỉ so ngày thường',value:1,display:'+1 triệu'},
          {label:'Chỉ so cuối tuần',value:1,display:'+1 triệu'},
        ]} max={8} unit="Chênh doanh thu ngày có khuyến mãi so với ngày không có, theo ví dụ tính tay"/>
      </Visual>
    default: return null
  }
}

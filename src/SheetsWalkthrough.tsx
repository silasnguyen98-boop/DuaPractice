import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, RotateCcw } from 'lucide-react'
import { sheetsColumns, sheetsRows } from './sheetsLessons'

type Demo = { title: string; tab: string; cell: string; formula: string; headers: string[]; rows: string[][]; steps: string[]; panel?: 'pivot' | 'chart' | 'freeze' }
const demos:Demo[]=[
  {
    "title": "Cộng ba số bằng SUM",
    "tab": "NhapMon",
    "cell": "A5",
    "formula": "=SUM(A2:A4)",
    "headers": [
      "Doanh thu"
    ],
    "rows": [
      [
        "100"
      ],
      [
        "200"
      ],
      [
        "300"
      ],
      [
        "600"
      ]
    ],
    "steps": [
      "Nhập 100 vào A2, 200 vào A3, 300 vào A4. Bấm A5 để đặt kết quả.",
      "Gõ =SUM(A2:A4). SUM cộng các số từ A2 đến A4.",
      "Nhấn Enter. A5 là 600. Thử đổi A2 thành 150: trong file của bạn, tổng sẽ thành 650."
    ]
  },
  {
    "title": "Tạo cột doanh thu đã thanh toán",
    "tab": "Orders",
    "cell": "I2",
    "formula": "=IF(H2=\"Paid\",F2*G2,0)",
    "headers": [],
    "rows": [],
    "steps": [
      "Đặt I1 là revenue rồi chọn I2. H2 là trạng thái, F2 là số lượng, G2 là đơn giá.",
      "Nhập IF: nếu Paid thì nhân số lượng với giá, nếu không thì lấy 0.",
      "Nhấn Enter rồi kéo I2 xuống I7. Cột doanh thu là 200, 300, 0, 300, 600, 900."
    ]
  },
  {
    "title": "Bỏ khoảng trắng trên một ví dụ nhỏ",
    "tab": "KiemTra",
    "cell": "B2",
    "formula": "=TRIM(A2)",
    "headers": [
      "Gốc",
      "Đã sửa"
    ],
    "rows": [
      [
        " Bắc ",
        "Bắc"
      ]
    ],
    "steps": [
      "Ở một tab thử, nhập chuỗi có khoảng trắng “ Bắc ” vào A2; chọn B2.",
      "Nhập =TRIM(A2). Hàm đọc A2 rồi bỏ khoảng trắng thường ở đầu và cuối.",
      "Nhấn Enter. B2 là Bắc. Ô A2 vẫn được giữ để đối chiếu."
    ]
  },
  {
    "title": "Cộng doanh thu khu vực Bắc",
    "tab": "Analysis",
    "cell": "B2",
    "formula": "=SUMIF(Orders!E2:E7,\"Bắc\",Orders!I2:I7)",
    "headers": [
      "Khu vực",
      "Doanh thu"
    ],
    "rows": [
      [
        "Bắc",
        "500"
      ]
    ],
    "steps": [
      "Nhập Khu vực ở A1, Doanh thu ở B1, Bắc ở A2. Bấm B2.",
      "Nhập SUMIF: xem nhãn khu vực tại Orders cột E, tìm Bắc, cộng số tương ứng ở cột I.",
      "Nhấn Enter. Kết quả 500 = 200 + 0 + 300."
    ]
  },
  {
    "title": "Tra tên sản phẩm bằng VLOOKUP",
    "tab": "Orders",
    "cell": "K2",
    "formula": "=VLOOKUP(D2,Products!$A$2:$C$4,2,FALSE)",
    "headers": [
      "product_name"
    ],
    "rows": [
      [
        "Sổ tay"
      ],
      [
        "Bút máy"
      ],
      [
        "Sổ tay"
      ],
      [
        "Sổ tay"
      ],
      [
        "Bút máy"
      ],
      [
        "Đèn bàn"
      ]
    ],
    "steps": [
      "Đặt K1 là product_name, chọn K2. D2 đang là mã P01.",
      "Nhập VLOOKUP. Vùng bảng tra là Products!$A$2:$C$4, cột kết quả là 2, FALSE để tìm chính xác.",
      "Nhấn Enter. K2 hiện Sổ tay. Kéo công thức xuống K7 để lấy tên các sản phẩm còn lại."
    ]
  },
  {
    "title": "Chỉ giữ các đơn Paid",
    "tab": "LocDon",
    "cell": "A2",
    "formula": "=FILTER(Orders!A2:I7,Orders!H2:H7=\"Paid\")",
    "headers": [],
    "rows": [],
    "steps": [
      "Tạo tab LocDon, chọn A2; chừa trống phần bên dưới và bên phải.",
      "Nhập FILTER: lấy các dòng từ Orders, giữ dòng có H bằng Paid.",
      "Nhấn Enter. Có 5 dòng kết quả. O03 đã hủy không nằm trong danh sách."
    ]
  },
  {
    "title": "QUERY: chọn cột rồi lọc đơn Paid",
    "tab": "QueryDemo",
    "cell": "A1",
    "formula": "=QUERY(Orders!A1:J7,\"select A,E,I where H = 'Paid'\",1)",
    "headers": [
      "order_id",
      "region",
      "revenue"
    ],
    "rows": [
      [
        "O01",
        "Bắc",
        "200"
      ],
      [
        "O02",
        "Nam",
        "300"
      ],
      [
        "O04",
        "Bắc",
        "300"
      ],
      [
        "O05",
        "Nam",
        "600"
      ],
      [
        "O06",
        "Nam",
        "900"
      ]
    ],
    "steps": [
      "Tạo tab QueryDemo trống rồi bấm A1.",
      "Nhập QUERY: select A,E,I lấy ba cột; where H = 'Paid' giữ đơn đã thanh toán. Số 1 báo có một hàng tiêu đề.",
      "Nhấn Enter. Kết quả có mã đơn, khu vực và doanh thu của 5 đơn Paid."
    ]
  },
  {
    "title": "Tạo Pivot table theo khu vực",
    "tab": "Analysis",
    "cell": "A1:B4",
    "formula": "",
    "headers": [
      "region",
      "SUM of revenue"
    ],
    "rows": [
      [
        "Bắc",
        "500"
      ],
      [
        "Nam",
        "1800"
      ],
      [
        "Grand Total",
        "2300"
      ]
    ],
    "steps": [
      "Chọn Orders!A1:J7, gồm cả hàng tiêu đề.",
      "Insert → Pivot table → New sheet → Create. Rows chọn region; Values chọn revenue, Summarize by SUM.",
      "Bảng tổng hợp có Bắc 500, Nam 1800, tổng 2300. So lại bằng phép cộng hai nhóm."
    ],
    "panel": "pivot"
  },
  {
    "title": "So tháng 2 với tháng 1",
    "tab": "TheoThang",
    "cell": "C3",
    "formula": "=B3/B2-1",
    "headers": [
      "Tháng",
      "Doanh thu",
      "Mức tăng"
    ],
    "rows": [
      [
        "2026-01",
        "500",
        ""
      ],
      [
        "2026-02",
        "1800",
        "260%"
      ]
    ],
    "steps": [
      "Bảng tháng có B2 = 500, B3 = 1800. Chọn C3; trong ví dụ này B2 khác 0.",
      "Nhập =B3/B2-1. Lấy tháng sau chia tháng trước rồi trừ 1.",
      "Nhấn Enter, chọn định dạng Percentage. Kết quả 260%; phần tăng là 1300 nghìn đồng."
    ]
  },
  {
    "title": "Tính trung bình từ năm đơn Paid",
    "tab": "ThongKe",
    "cell": "B2",
    "formula": "=AVERAGE(A2:A6)",
    "headers": [
      "Doanh thu Paid",
      "Trung bình"
    ],
    "rows": [
      [
        "200",
        "460"
      ],
      [
        "300",
        ""
      ],
      [
        "300",
        ""
      ],
      [
        "600",
        ""
      ],
      [
        "900",
        ""
      ]
    ],
    "steps": [
      "Đặt danh sách đã lọc 200, 300, 300, 600, 900 vào A2:A6. Chọn B2.",
      "Nhập =AVERAGE(A2:A6): hàm cộng năm giá trị rồi chia cho 5.",
      "Nhấn Enter. Kết quả 460. Có thể thử =MEDIAN(A2:A6) ở B3 để thấy trung vị 300."
    ]
  },
  {
    "title": "Vẽ biểu đồ từ hai tháng",
    "tab": "TheoThang",
    "cell": "A1:B3",
    "formula": "",
    "headers": [
      "Tháng",
      "Doanh thu"
    ],
    "rows": [
      [
        "2026-01",
        "500"
      ],
      [
        "2026-02",
        "1800"
      ]
    ],
    "steps": [
      "Chọn TheoThang!A1:B3, gồm tên cột và hai tháng.",
      "Insert → Chart. Trong Setup, chọn Column chart và kiểm tra cột nhãn cùng cột doanh thu.",
      "Trong Customize, đặt tên và đơn vị nghìn đồng. Hai cột phải khớp 500 và 1800."
    ],
    "panel": "chart"
  },
  {
    "title": "Tra danh mục sản phẩm",
    "tab": "Orders",
    "cell": "K2",
    "formula": "=VLOOKUP(D2,Products!$A$2:$C$4,3,FALSE)",
    "headers": [
      "category"
    ],
    "rows": [
      [
        "Văn phòng phẩm"
      ],
      [
        "Văn phòng phẩm"
      ],
      [
        "Văn phòng phẩm"
      ],
      [
        "Văn phòng phẩm"
      ],
      [
        "Văn phòng phẩm"
      ],
      [
        "Gia dụng"
      ]
    ],
    "steps": [
      "Trên bản sao Orders, dùng K1 = category rồi chọn K2.",
      "Nhập VLOOKUP như bài 5 nhưng lấy cột thứ 3 của Products, tức danh mục.",
      "Nhấn Enter và kéo xuống K7. Tổng doanh thu vẫn phải là 2300."
    ]
  },
  {
    "title": "Điền doanh thu vào báo cáo",
    "tab": "Report",
    "cell": "B2",
    "formula": "=SUM(Orders!I2:I7)",
    "headers": [
      "Chỉ số",
      "Giá trị"
    ],
    "rows": [
      [
        "Doanh thu Paid",
        "2300"
      ],
      [
        "Số đơn Paid",
        "5"
      ],
      [
        "Trung bình mỗi đơn",
        "460"
      ]
    ],
    "steps": [
      "Tạo tab Report, ghi nhãn ba chỉ số vào A2:A4. Chọn B2.",
      "Nhập =SUM(Orders!I2:I7) để lấy tổng doanh thu.",
      "B2 là 2300. Sau đó B3 dùng COUNTIF để đếm 5 đơn Paid, B4 dùng =B2/B3 để tính 460."
    ]
  },
  {
    "title": "Đối chiếu tổng trước khi kết luận",
    "tab": "Analysis",
    "cell": "B2",
    "formula": "=SUM(Orders!I2:I7)",
    "headers": [
      "Kiểm tra",
      "Nghìn đồng"
    ],
    "rows": [
      [
        "Tổng doanh thu Paid",
        "2300"
      ]
    ],
    "steps": [
      "Chọn B2 trên tab Analysis; A2 ghi Tổng doanh thu Paid.",
      "Nhập SUM cho đúng 6 ô revenue từ Orders!I2:I7.",
      "Tổng 2300 phải bằng 500 + 1800 theo cả hai cách chia: tháng và khu vực."
    ]
  }
]

export default function SheetsWalkthrough({ index }: { index: number }) {
  const [step, setStep] = useState(0)
  const tableRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = tableRef.current
    const cell = container?.querySelector<HTMLElement>('.gs-selected')
    if (container && cell) container.scrollLeft = Math.max(0, cell.offsetLeft - container.clientWidth / 2)
  }, [step, index])
  const demo = demos[index]
  const done = step === 2
  const orders = demo.tab === 'Orders'
  const filtered = index === 5
  const source = sheetsRows.map((r,i)=>[...r, ['200','300','0','300','600','900'][i], r[1].slice(0,7)])
  let grid: string[][] = orders ? [sheetsColumns, ...source] : [demo.headers, ...demo.rows]
  if (orders && demo.headers.length) grid = grid.map((r,i)=>[...r, i===0?demo.headers[0]:done?(demo.rows[i-1]?.[0]??''):''])
  if (index === 1 && !done) grid = grid.map((r,i)=>i===0?r:r.map((value,c)=>c===8?'':value))
  if (demo.panel === 'pivot' && step === 0) grid = [sheetsColumns, ...source]
  if (filtered) grid = [sheetsColumns.slice(0,9),...(done?source.filter(r=>r[7]==='Paid').map(r=>r.slice(0,9)):Array.from({length:5},()=>Array(9).fill('')))]
  const selectedColumn = demo.cell.charCodeAt(0)-65
  const selectedRow = Number(demo.cell.match(/\d+/)?.[0]??1)-1
  return <figure className="gs-demo"><figcaption><span className="gs-demo-label">THAO TÁC TRỰC QUAN</span><h3>{demo.title}</h3><p>Giao diện minh họa Google Sheets · dùng dữ liệu của bài · tiền: nghìn đồng</p></figcaption>
    <div className="gs-steps" aria-label="Các bước thao tác">{['Chọn vùng','Thực hiện','Đối chiếu'].map((label,i)=><button key={label} aria-current={step===i?'step':undefined} onClick={()=>setStep(i)}><span>{step>i?<Check size={13}/>:i+1}</span>{label}</button>)}</div>
    <div className="gs-window"><div className="gs-title"><FileSpreadsheet size={24}/><div><strong>Phân tích bán hàng</strong><small>Minh họa thao tác · DuaData</small></div><span>Chỉ xem minh họa</span></div>
      <div className="gs-menu" aria-hidden="true">{['File','Edit','View','Insert','Format','Data','Tools'].map(item=><span className={step===1&&((demo.panel==='freeze'&&item==='View')||((demo.panel==='chart'||demo.panel==='pivot')&&item==='Insert'))?'gs-menu-active':''} key={item}>{item}</span>)}</div>
      <div className="gs-formula-bar"><span>{demo.panel==='pivot'&&step===0?'A1:J7':demo.cell}</span><i>fx</i><code>{step>0?demo.formula:'Chọn ô hoặc vùng được đánh dấu bên dưới'}</code></div>
      {demo.panel&&step===1&&<div className="gs-instruction-menu"><strong>{demo.panel==='freeze'?'View → Freeze': 'Insert'}</strong><span>{demo.panel==='freeze'?'1 row':demo.panel==='pivot'?'Pivot table → New sheet → Create':'Chart → Chart editor → Setup'}</span></div>}
      <div className="gs-canvas"><div ref={tableRef} className="gs-table-scroll" tabIndex={0} role="region" aria-label="Bảng tính minh họa, cuộn ngang để xem các cột"><table><caption className="gs-sr-only">{demo.tab} · {demo.title} · bước {step+1}</caption><thead><tr><th></th>{Array.from({length:Math.max(grid[0]?.length??0,4)},(_,i)=><th key={i}>{String.fromCharCode(65+i)}</th>)}</tr></thead><tbody>{Array.from({length:Math.max(grid.length,7)},(_,r)=><tr key={r} className={demo.panel==='freeze'&&done&&r===0?'gs-frozen':''}><th scope="row">{r+1}</th>{Array.from({length:Math.max(grid[0]?.length??0,4)},(_,c)=>{const output = !orders&&!filtered&&demo.panel!=='chart'&&(demo.panel==='pivot'?step>0&&r>0:index===6?true:r===selectedRow&&c===selectedColumn); const range=demo.cell.includes(':'); const selected=demo.panel==='pivot'&&step===0?r<7:range?(orders?r===0: r<grid.length&&c<2):r===selectedRow&&c===selectedColumn;return <td key={c} className={`${selected?'gs-selected ':''}${done&&output?'gs-output ':''}${r===0?'gs-heading ':''}`}><span>{output&&!done?'':grid[r]?.[c]??''}</span></td>})}</tr>)}</tbody></table></div>
      {demo.panel==='pivot'&&step>0&&<aside className="gs-editor"><strong>Pivot table editor</strong><small>Data range</small><code>Orders!A1:J7</code><small>Rows</small><span>region</span><small>Values</small><span>revenue · SUM</span></aside>}
      {demo.panel==='chart'&&step>0&&<aside className="gs-editor"><strong>Chart editor</strong><small>Setup · Column chart</small><code>{demo.tab}!A1:B3</code>{done&&<svg viewBox="0 0 200 150" role="img" aria-label="Doanh thu tháng 1: 500, tháng 2: 1800 nghìn đồng"><text x="10" y="16" fontSize="9">Doanh thu · nghìn đồng</text><line x1="20" x2="185" y1="125" y2="125" stroke="#9eafa3"/><rect className="gs-chart-bar" x="45" y="100" width="35" height="25" fill="#86ae96"/><rect className="gs-chart-bar" x="120" y="35" width="35" height="90" fill="#32835b"/><text x="62" y="92" textAnchor="middle" fontSize="10">500</text><text x="137" y="27" textAnchor="middle" fontSize="10">1800</text><text x="62" y="140" textAnchor="middle" fontSize="10">Tháng 1</text><text x="137" y="140" textAnchor="middle" fontSize="10">Tháng 2</text></svg>}</aside>}</div>
      <div className="gs-tabs"><span>＋</span>{['Orders','Products',...(orders?[]:[demo.tab])].map(tab=><span className={tab===(demo.panel==='pivot'&&step===0?'Orders':demo.tab)?'gs-tab-active':''} key={tab}>{tab} ▾</span>)}</div>
    </div>
    <div className="gs-step-caption" aria-live="polite"><span>0{step+1}</span><p>{demo.steps[step]}</p></div>
    <div className="gs-controls"><button onClick={()=>setStep(0)} aria-label="Xem lại từ đầu"><RotateCcw size={15}/>Xem lại</button><div><button disabled={step===0} onClick={()=>setStep(step-1)}><ArrowLeft size={15}/>Trước</button><button disabled={done} onClick={()=>setStep(step+1)}>Bước tiếp<ArrowRight size={15}/></button></div></div>
    {demo.panel && <p className="gs-source">Đối chiếu thao tác: <a href={demo.panel === 'pivot' ? 'https://support.google.com/docs/answer/1272900?hl=en' : demo.panel === 'chart' ? 'https://support.google.com/docs/answer/63824?hl=en' : 'https://support.google.com/docs/answer/9060449?hl=en'} target="_blank" rel="noreferrer">Hướng dẫn chính thức Google Sheets ↗</a></p>}
  </figure>
}

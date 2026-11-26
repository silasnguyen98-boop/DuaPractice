import {Check,ChevronDown,X} from 'lucide-react'
import './PracticeTestDetails.css'
export default function PracticeTestDetails({tests}:{tests:{label:string;passed:boolean;error?:string}[]}){
 const passed=tests.filter(test=>test.passed).length,allPassed=passed===tests.length
 return <details className="practice-test-details" open={!allPassed}><summary><span>{allPassed?'Xem chi tiết kiểm tra':'Chi tiết kiểm tra'}</span><small>{passed}/{tests.length} đạt</small><ChevronDown size={15}/></summary><p className="practice-test-note">Bài làm được đối chiếu trên các bộ dữ liệu và yêu cầu dưới đây.</p><div className="test-list">{tests.map((test,index)=><div className="test-row" key={`${test.label}-${index}`}><span className={`test-status ${test.passed?'passed':'failed'}`}>{test.passed?<Check size={12}/>:<X size={12}/>}</span><span className="test-index">#{index+1}</span><span className="test-label">{test.label}{!test.passed&&test.error&&<small>{test.error}</small>}</span><strong className={test.passed?'test-pass-text':'test-fail-text'}>{test.passed?'Đúng':'Chưa đúng'}</strong></div>)}</div></details>
}

import './LoadingScreen.css'
export default function LoadingScreen({ message = 'Đang chuẩn bị không gian học tập…', compact = false }: { message?: string; compact?: boolean }) {
  return <div className={`datalab-loading${compact ? ' datalab-loading-compact' : ''}`} role="status" aria-live="polite"><div className="datalab-loading-content"><div className="datalab-loading-mark" aria-hidden="true"><span/><span/><span/></div><div className="datalab-loading-brand" aria-hidden="true">data<span>lab</span></div><p>{message}</p><div className="datalab-loading-dots" aria-hidden="true"><i/><i/><i/></div>{!compact && <span className="datalab-loading-owner">Một sản phẩm của <strong>DUA Edu</strong></span>}</div></div>
}

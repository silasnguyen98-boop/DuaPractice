import AppNavigation from './AppNavigation'
import PromoCodeRedeem from './PromoCodeRedeem'
import type {LearningRoute} from './routeModel'

export default function GiftCodePage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 const fromLink=Boolean(new URLSearchParams(window.location.search).get('code'))
 return <div className="app-shell general-shell gift-code-shell"><AppNavigation section="gifts" language={language} onLanguage={onLanguage} onSection={onSection} trail="Nhận quà"/><main className="gift-code-main"><header className="gift-code-heading"><p className="gift-page-wordmark">DUA EDU <span>✦</span> A LITTLE GIFT FOR YOUR NEXT STEP</p><h1>{fromLink?'Một món quà. Nhiều điều để khám phá.':'Nhập mã nhận quà'}</h1><p>Gửi bạn một chút động lực, cho những bước tiến tiếp theo.</p></header><PromoCodeRedeem/><a className="gift-code-profile-link" href="/profile">Xem hồ sơ và quyền lợi của tôi →</a></main></div>
}

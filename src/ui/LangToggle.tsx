import type { Lang } from '../i18n/lang'
import { useLang } from '../i18n/lang'
import { useCV } from '../i18n/useCV'
import './langToggle.css'

const LANGS: Lang[] = ['en', 'vi']

/** Công tắc EN/VI ở góc trên bên phải. Viên "hành tinh" trượt sang ngôn ngữ đang chọn. */
export default function LangToggle({ onSwitch }: { onSwitch: (l: Lang) => void }) {
  const { lang } = useLang()
  const { ui } = useCV()
  return (
    <div className={`lang lang--${lang}`} role="group" aria-label={ui.langAria}>
      <span className="lang-orb" aria-hidden />
      {LANGS.map((l) => (
        <button key={l} type="button" aria-pressed={l === lang} onClick={() => onSwitch(l)} lang={l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

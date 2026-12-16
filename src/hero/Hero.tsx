import { useCV } from '../i18n/useCV';
import './hero.css';

// Tách chuỗi thành từng ký tự hiển thị (an toàn với dấu tiếng Việt).
function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Seg) return Array.from(new Seg('vi', { granularity: 'grapheme' }).segment(text.normalize('NFC')), (s) => s.segment);
  return Array.from(text.normalize('NFC'));
}

const LETTER_START = 0.5; // giây trước khi chữ đầu tiên hiện
const LETTER_STEP = 0.07; // giây giữa hai chữ

export default function Hero() {
  const { eyebrow, nameLines, nameAccent, title, role, scrollCue } = useCV().hero;

  // chỉ số bắt đầu của mỗi dòng tên, để độ trễ chạy liền mạch qua các dòng
  const lineStarts = nameLines.map((_, n) => graphemes(nameLines.slice(0, n).join('')).length);
  const nameDone = LETTER_START + graphemes(nameLines.join('')).length * LETTER_STEP + 0.5;
  const titleChars = graphemes(title);
  const titleDone = nameDone + titleChars.length * 0.05 + 0.2;

  return (
    <section className="hero" id="top" aria-label={`${nameLines.join(' ')}, ${title}`}>
      <div className="hero__inner">
        <p className="hero__eyebrow" style={{ animationDelay: '0.2s' }}>
          <span className="hero__dot" /> {eyebrow}
        </p>

        <h1 className="hero__name" aria-hidden="true">
          {nameLines.map((line, n) => (
            <span className={`hero__line${n === nameAccent ? ' hero__line--accent' : ''}`} key={line}>
              {graphemes(line).map((ch, k) => {
                const delay = LETTER_START + (lineStarts[n] + k) * LETTER_STEP;
                return (
                  <span
                    key={k}
                    className={ch === ' ' ? 'hero__space' : 'hero__char'}
                    style={{ animationDelay: `${delay}s` }}
                  >
                    {ch === ' ' ? ' ' : ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <p className="hero__title" aria-hidden="true">
          {titleChars.map((ch, k) => (
            <span key={k} className="hero__type" style={{ animationDelay: `${nameDone + k * 0.05}s` }}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
          <span className="hero__caret" style={{ animationDelay: `${nameDone}s` }} />
        </p>

        <p className="hero__role" style={{ animationDelay: `${titleDone}s` }}>
          {role}
        </p>
      </div>

      <a className="hero__cue" href="#about" style={{ animationDelay: `${titleDone + 0.4}s` }}>
        <span>{scrollCue}</span>
        <span className="hero__cue-line" />
      </a>
    </section>
  );
}

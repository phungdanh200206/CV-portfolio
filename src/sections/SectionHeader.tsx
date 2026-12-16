type Props = { index: string; kicker: string; title: string; id?: string }

export function SectionHeader({ index, kicker, title, id }: Props) {
  return (
    <header className="sec-head" data-reveal>
      <p className="sec-kicker">
        <span className="sec-index">{index}</span>
        <span className="sec-line" aria-hidden />
        {kicker}
      </p>
      <h2 className="sec-title" id={id}>
        {title}
      </h2>
    </header>
  )
}

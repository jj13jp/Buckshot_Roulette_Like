interface Props {
  log: string[]
}

/** 直近のアクションログを数件表示する。 */
export function ActionLog({ log }: Props) {
  const recent = log.slice(-5)
  return (
    <div className="no-select flex w-64 flex-col gap-0.5 rounded border border-ash-border bg-ash-panel/60 p-2 backdrop-blur">
      <div className="mb-1 text-[9px] uppercase tracking-[0.3em] text-ash-border">Log</div>
      {recent.map((line, i) => (
        <div
          key={i}
          className="text-[11px] leading-tight text-ash-text"
          style={{ opacity: 0.4 + (0.6 * (i + 1)) / recent.length }}
        >
          › {line}
        </div>
      ))}
    </div>
  )
}

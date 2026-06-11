import type { Combatant } from '@bsr/game-core'
import { cn } from '@/lib/cn'

interface Props {
  name: string
  combatant: Combatant
  active: boolean
  align: 'left' | 'right'
}

/** プレイヤー／ディーラー共通のステータス表示（名前・HP・手錠）。 */
export function CombatantHUD({ name, combatant, active, align }: Props) {
  const hearts = Array.from({ length: combatant.maxHp }, (_, i) => i < combatant.hp)
  return (
    <div
      className={cn(
        'no-select flex flex-col gap-1 rounded border bg-ash-panel/80 px-4 py-3 backdrop-blur',
        active ? 'border-blood-bright/70 animate-pulse-blood' : 'border-ash-border',
        align === 'right' && 'items-end',
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-ash-text">{name}</span>
        {combatant.cuffed && (
          <span className="emoji text-xs" title="手錠で拘束中">
            🔗
          </span>
        )}
      </div>
      <div className="flex gap-1.5">
        {hearts.map((alive, i) => (
          <span
            key={i}
            className={cn(
              'h-3 w-3 rotate-45 rounded-[2px] border transition-all duration-300',
              alive
                ? 'border-blood-bright bg-blood-bright shadow-[0_0_6px_rgba(220,38,38,0.7)]'
                : 'border-ash-border bg-transparent',
            )}
          />
        ))}
      </div>
    </div>
  )
}

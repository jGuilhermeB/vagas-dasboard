import type { ChanceTier } from '@/domain/job';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';

export interface TierBadgeProps {
  tier: ChanceTier;
  estimated?: boolean;
  showPrefix?: boolean;
}

const TIER_META: Record<ChanceTier, { label: string; variant: BadgeVariant }> =
  {
    1: { label: 'Altíssima', variant: 'emerald' },
    2: { label: 'Alta', variant: 'cyan' },
    3: { label: 'Média', variant: 'amber' },
    4: { label: 'Desafio', variant: 'rose' },
  };

export function TierBadge({
  tier,
  estimated = false,
  showPrefix = true,
}: TierBadgeProps) {
  const meta = TIER_META[tier];

  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge variant={meta.variant}>
        {showPrefix ? `N${tier} · ${meta.label}` : meta.label}
      </Badge>
      {estimated ? (
        <span
          title="Classificação estimada a partir dos critérios do lote"
          className="font-mono text-[10px] text-zinc-500"
        >
          est.
        </span>
      ) : null}
    </span>
  );
}

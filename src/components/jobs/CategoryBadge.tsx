import type { JobCategory } from '@/domain/job';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';

export interface CategoryBadgeProps {
  category: JobCategory;
}

const CATEGORY_META: Record<
  JobCategory,
  { label: string; variant: BadgeVariant }
> = {
  BR_TI: { label: 'Brasil · TI', variant: 'cyan' },
  BR_NAO_TI: { label: 'Brasil · Não-TI', variant: 'amber' },
  GLOBAL_USD: { label: 'Global · USD', variant: 'violet' },
};

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

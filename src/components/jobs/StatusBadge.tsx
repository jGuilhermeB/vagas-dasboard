import type { ApplicationStatus } from '@/domain/job';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';

export interface StatusBadgeProps {
  status: ApplicationStatus;
}

const STATUS_META: Record<
  ApplicationStatus,
  { label: string; variant: BadgeVariant }
> = {
  nao_aplicada: { label: 'Não aplicada', variant: 'slate' },
  em_andamento: { label: 'Em andamento', variant: 'amber' },
  aplicada: { label: 'Aplicada', variant: 'emerald' },
  entrevista: { label: 'Entrevista', variant: 'violet' },
  oferta: { label: 'Oferta', variant: 'emerald' },
  encerrada: { label: 'Encerrada', variant: 'rose' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

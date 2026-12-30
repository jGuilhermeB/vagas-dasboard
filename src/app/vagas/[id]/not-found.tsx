import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';

export default function VagaNotFound() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg text-center">
        <CardContent className="space-y-5 p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
              <path d="M8 11h6" />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-slate-50">
              Vaga não encontrada
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Não foi possível localizar uma vaga com esse identificador no
              catálogo. O endereço pode estar incorreto ou a oportunidade pode
              não estar detalhada nesta transcrição.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/vagas"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/20 px-4 py-2 text-sm font-medium text-cyan-100 transition-colors hover:border-cyan-400 hover:bg-cyan-500/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
            >
              <span aria-hidden="true">←</span>
              <span>Voltar para vagas</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
            >
              Ir para o painel
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

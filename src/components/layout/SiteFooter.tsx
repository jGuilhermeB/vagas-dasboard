import clsx from 'clsx';
import { container } from '@/container';

export interface SiteFooterProps {
  className?: string;
}

export async function SiteFooter({ className }: SiteFooterProps) {
  const snapshot = await container.sheetSnapshotReader.get();

  return (
    <footer
      className={clsx(
        'mt-auto border-t border-zinc-900 bg-zinc-950',
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>José Guilherme Barroso · Fortaleza, CE</p>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={snapshot.sheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-200"
          >
            Planilha Mestre (Google Sheets) ↗
          </a>
          <a
            href={snapshot.resumesFolderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-zinc-200"
          >
            Pasta Currículos (.docx) ↗
          </a>
        </div>
      </div>
    </footer>
  );
}

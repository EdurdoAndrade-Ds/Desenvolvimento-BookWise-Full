import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** Caminho de volta ao catalogo para as telas secundarias do leitor. */
export default function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Caminho" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1 text-slate-600 dark:text-slate-300">
        <li>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center font-medium text-brand-700 hover:underline dark:text-brand-300"
          >
            Catálogo
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-4 w-4" />
        </li>
        <li aria-current="page" className="font-semibold text-slate-800 dark:text-slate-100">
          {current}
        </li>
      </ol>
    </nav>
  );
}

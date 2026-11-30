import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ShoppingCart } from 'lucide-react';
import BookCover from '../../components/BookCover';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Book } from '../../types/api';
import { booksService } from '../../services/booksService';
import { loansService } from '../../services/loansService';
import { reservationsService } from '../../services/reservationsService';
import { salesService } from '../../services/salesService';
import { finesService } from '../../services/finesService';
import { describeActionError } from '../../lib/apiMessages';
import { ApiError } from '../../services/http';
import { formatCurrency } from '../../lib/format';
import { useCurrentCustomer } from '../../context/useCurrentCustomer';

type Action = 'reserve' | 'borrow' | 'buy';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer } = useCurrentCustomer();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasPendingFine, setHasPendingFine] = useState(false);

  // A multa pendente bloqueia novos emprestimos: avisa antes de tentar.
  useEffect(() => {
    setHasPendingFine(false);
    if (!customer) return;
    finesService
      .list({ userId: customer.id, size: 100 })
      .then((page) => setHasPendingFine(page.content.some((f) => f.paymentStatus === 'PENDING')))
      .catch(() => setHasPendingFine(false));
  }, [customer]);

  const load = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const result = await booksService.getById(Number(id));
      setBook(result);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o livro.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const runAction = async (action: Action) => {
    if (!customer || !book) return;

    setBusy(action);
    setError(null);
    setSuccess(null);
    try {
      if (action === 'reserve') {
        await reservationsService.create({
          userId: customer.id,
          bookId: book.id,
        });
        setSuccess('Reserva realizada com sucesso.');
      } else if (action === 'borrow') {
        await loansService.create({
          userId: customer.id,
          items: [{ bookId: book.id, quantity: 1 }],
        });
        setSuccess('Empréstimo realizado com sucesso.');
      } else {
        await salesService.create({
          userId: customer.id,
          paymentMethod: 'Portal',
          items: [{ bookId: book.id, quantity: 1 }],
        });
        setSuccess('Compra realizada com sucesso.');
      }
      await load();
    } catch (err) {
      setError(describeActionError(err));
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 dark:text-slate-400">
        Carregando livro...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
          Livro não encontrado
        </h1>
        <Link to="/" className="mt-4 inline-block text-brand-600 hover:underline">
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  if (!book) {
    return <p className="text-red-700 dark:text-red-400">{error ?? 'Livro indisponível.'}</p>;
  }

  const available = (book.stock ?? 0) > 0;
  const reasons: string[] = [];
  if (!customer) reasons.push('Selecione um cliente no cabeçalho para continuar.');
  else {
    if (!available) {
      reasons.push(
        'Emprestar e Comprar indisponíveis: sem exemplares em estoque. Você ainda pode reservar.',
      );
    }
    if (hasPendingFine) {
      reasons.push('Emprestar bloqueado: você tem multa pendente.');
    }
  }
  const canBorrow = Boolean(customer) && available && !hasPendingFine;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
          {success}
        </div>
      )}

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[minmax(16rem,24rem)_1fr] md:p-10 dark:border-slate-800 dark:bg-slate-900">
        <BookCover book={book} className="min-h-72 rounded-2xl" iconClassName="h-32 w-32" />

        <div className="flex flex-col">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-brand-600 dark:text-brand-400">
              {book.genre ?? 'Acervo BookWise'}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-800 dark:text-slate-100">
              {book.title}
            </h1>
            <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">{book.author}</p>
            <p className="mt-6 text-sm leading-6 text-slate-600 dark:text-slate-300">
              ISBN: {book.isbn} · {book.publishedYear ?? 'Ano não informado'} ·{' '}
              {book.format === 'PHYSICAL' ? 'Físico' : 'Digital'}
            </p>
            {book.categories && book.categories.length > 0 && (
              <ul aria-label="Categorias" className="mt-4 flex flex-wrap gap-2">
                {book.categories.map((category) => (
                  <li
                    key={category.id}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  >
                    {category.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto pt-8">
            <div className="flex items-end justify-between gap-4">
              <span className="text-2xl font-bold text-brand-700 dark:text-brand-400">
                {book.price !== undefined ? formatCurrency(book.price) : 'Preço sob consulta'}
              </span>
              <span
                className={`text-sm font-medium ${available ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}
              >
                {available ? `${book.stock} disponível(is)` : 'Esgotado'}
              </span>
            </div>

            {reasons.length > 0 && (
              <div
                id="action-disabled-reason"
                className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  {reasons.map((reason) => (
                    <p key={reason}>{reason}</p>
                  ))}
                  {hasPendingFine && (
                    <Link to="/my-fines" className="font-semibold underline">
                      Ver minhas multas
                    </Link>
                  )}
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                disabled={!customer || busy !== null}
                aria-describedby={!customer ? 'action-disabled-reason' : undefined}
                onClick={() => runAction('reserve')}
                className="rounded-xl border border-brand-200 px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-brand-800 dark:text-brand-300 dark:hover:bg-brand-950"
              >
                Reservar
              </button>
              <button
                disabled={!canBorrow || busy !== null}
                aria-describedby={reasons.length > 0 ? 'action-disabled-reason' : undefined}
                onClick={() => runAction('borrow')}
                className="rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === 'borrow' ? 'Processando...' : 'Emprestar'}
              </button>
              <button
                disabled={!customer || !available || busy !== null}
                aria-describedby={reasons.length > 0 ? 'action-disabled-reason' : undefined}
                onClick={() => runAction('buy')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" />
                {busy === 'buy' ? 'Processando...' : 'Comprar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

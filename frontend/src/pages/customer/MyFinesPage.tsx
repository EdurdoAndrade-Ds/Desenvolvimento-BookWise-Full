import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Fine } from '../../types/api';
import { finesService } from '../../services/finesService';
import { ApiError } from '../../services/http';
import { formatCurrency, formatDate } from '../../lib/format';
import { useCurrentCustomer } from '../../context/useCurrentCustomer';
import {
  CustomerPage,
  CustomerPrompt,
  EmptyMessage,
  ErrorMessage,
  ListSkeleton,
} from '../../components/CustomerPageParts';
import { FINE_STATUS_LABELS, FINE_STATUS_STYLES } from '../../lib/fineStatus';

export default function MyFinesPage() {
  const { customer } = useCurrentCustomer();
  const [items, setItems] = useState<Fine[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    setError(null);
    try {
      const data = await finesService.list({ userId: customer.id, size: 100 });
      setItems(data.content);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar suas multas.');
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => {
    setItems([]);
    setError(null);
    void load();
  }, [load]);

  const pay = async (fine: Fine) => {
    try {
      await finesService.pay(fine.id);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível registrar o pagamento.');
    }
  };

  if (!customer) {
    return (
      <CustomerPage title="Minhas multas">
        <CustomerPrompt message="Selecione um cliente no cabeçalho para visualizar suas multas." />
      </CustomerPage>
    );
  }
  if (error) {
    return (
      <CustomerPage title="Minhas multas">
        <ErrorMessage message={error} onRetry={load} />
      </CustomerPage>
    );
  }
  if (loading) {
    return (
      <CustomerPage title="Minhas multas">
        <ListSkeleton />
      </CustomerPage>
    );
  }
  if (items.length === 0) {
    return (
      <CustomerPage title="Minhas multas">
        <EmptyMessage message="Você não possui multas." />
      </CustomerPage>
    );
  }

  const pending = items.filter((fine) => fine.paymentStatus === 'PENDING');
  const pendingTotal = pending.reduce((sum, fine) => sum + fine.value, 0);

  return (
    <CustomerPage title="Minhas multas">
      {pending.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <strong>{formatCurrency(pendingTotal)} em multas pendentes.</strong> Novos empréstimos
            ficam bloqueados até o pagamento. Pague abaixo para liberar.
          </p>
        </div>
      )}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                {formatCurrency(item.value)}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {item.daysLate > 0
                  ? `${formatCurrency(item.value / item.daysLate)} por dia × ${item.daysLate} dia(s) em atraso`
                  : 'Atraso apurado na devolução'}{' '}
                ·{' '}
                {item.paymentDate
                  ? `paga em ${formatDate(item.paymentDate)}`
                  : 'pague para liberar novos empréstimos'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${FINE_STATUS_STYLES[item.paymentStatus]}`}
              >
                {FINE_STATUS_LABELS[item.paymentStatus]}
              </span>
              {item.paymentStatus === 'PENDING' && (
                <button
                  onClick={() => pay(item)}
                  className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Pagar multa
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </CustomerPage>
  );
}

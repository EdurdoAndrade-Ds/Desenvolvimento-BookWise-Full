import type { LoanStatus } from '../types/api';

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  ACTIVE: 'Ativo',
  RETURNED: 'Devolvido',
  LATE: 'Atrasado',
};

export const LOAN_STATUS_STYLES: Record<LoanStatus, string> = {
  ACTIVE: 'bg-brand-100 text-brand-700 dark:bg-brand-600/20 dark:text-brand-300',
  RETURNED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  LATE: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
};

/** Dias restantes ate a devolucao a partir dos quais o emprestimo "vence em breve". */
export const DUE_SOON_DAYS = 3;

export type DueTone = 'ok' | 'soon' | 'late' | 'done';

export interface DueInfo {
  tone: DueTone;
  label: string;
}

const MS_PER_DAY = 86_400_000;

function toUtcDay(iso: string): number {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

/** Situacao do prazo de devolucao: no prazo, vence em breve, atrasado ou devolvido. */
export function loanDueInfo(
  loan: { status: LoanStatus; dueDate: string },
  today: Date = new Date(),
): DueInfo {
  if (loan.status === 'RETURNED') return { tone: 'done', label: 'Devolvido' };
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((toUtcDay(loan.dueDate) - todayUtc) / MS_PER_DAY);
  if (loan.status === 'LATE' || days < 0) {
    const late = Math.abs(days);
    return { tone: 'late', label: `Atrasado há ${late} dia(s)` };
  }
  if (days <= DUE_SOON_DAYS) {
    return {
      tone: 'soon',
      label: days === 0 ? 'Vence hoje' : `Vence em ${days} dia(s)`,
    };
  }
  return { tone: 'ok', label: `No prazo · ${days} dias restantes` };
}

export const DUE_TONE_STYLES: Record<DueTone, string> = {
  ok: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  soon: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
  late: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
  done: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
};

import { describe, expect, it } from 'vitest';
import { loanDueInfo } from './loanStatus';

const today = new Date(2026, 5, 10); // 10/06/2026

describe('loanDueInfo', () => {
  it('no prazo quando faltam mais de 3 dias', () => {
    expect(loanDueInfo({ status: 'ACTIVE', dueDate: '2026-06-20' }, today).tone).toBe('ok');
  });

  it('vence em breve a partir de 3 dias e no próprio dia', () => {
    expect(loanDueInfo({ status: 'ACTIVE', dueDate: '2026-06-13' }, today)).toEqual({
      tone: 'soon',
      label: 'Vence em 3 dia(s)',
    });
    expect(loanDueInfo({ status: 'ACTIVE', dueDate: '2026-06-10' }, today).label).toBe(
      'Vence hoje',
    );
  });

  it('atrasado quando o status é LATE ou a data passou', () => {
    expect(loanDueInfo({ status: 'LATE', dueDate: '2026-06-07' }, today).label).toBe(
      'Atrasado há 3 dia(s)',
    );
    expect(loanDueInfo({ status: 'ACTIVE', dueDate: '2026-06-09' }, today).tone).toBe('late');
  });

  it('devolvido não depende da data', () => {
    expect(loanDueInfo({ status: 'RETURNED', dueDate: '2020-01-01' }, today).tone).toBe('done');
  });
});

import { describe, expect, it } from 'vitest';
import { ApiError } from '../services/http';
import { describeActionError } from './apiMessages';

describe('describeActionError', () => {
  it('explica o 409 de multa pendente', () => {
    const err = new ApiError(
      409,
      'Usuario possui multa pendente e nao pode realizar novos emprestimos',
    );
    expect(describeActionError(err)).toContain('multa pendente');
    expect(describeActionError(err)).toContain('Minhas multas');
  });

  it('explica o 409 de estoque', () => {
    const err = new ApiError(409, "Estoque insuficiente para o livro 'X' (disponivel: 0)");
    expect(describeActionError(err)).toBe('Não há estoque suficiente para concluir esta ação.');
  });

  it('repassa outras mensagens 409 e trata 404', () => {
    expect(describeActionError(new ApiError(409, 'Venda ja cancelada'))).toBe('Venda ja cancelada');
    expect(describeActionError(new ApiError(404, 'x'))).toContain('não encontrado');
  });

  it('usa texto padrão para erros desconhecidos', () => {
    expect(describeActionError(new Error('boom'))).toBe('Não foi possível concluir a ação.');
  });
});

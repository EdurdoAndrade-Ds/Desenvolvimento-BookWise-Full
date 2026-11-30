import { ApiError } from '../services/http';

/**
 * O back-end responde 409 para qualquer regra de negocio (estoque, multa
 * pendente, limites). Traduz as mensagens conhecidas para texto direto ao leitor
 * e repassa a mensagem da API quando nao reconhece a regra.
 */
export function describeActionError(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Não foi possível concluir a ação.';
  if (err.status === 404) return 'Livro ou cliente não encontrado.';
  if (err.status !== 409) return err.message;

  const message = err.message.toLowerCase();
  if (message.includes('multa pendente')) {
    return 'Você tem multa pendente e não pode pegar novos empréstimos. Pague em Minhas multas.';
  }
  if (message.includes('estoque')) {
    return 'Não há estoque suficiente para concluir esta ação.';
  }
  if (message.includes('maximo de emprestimos')) {
    return 'Você atingiu o limite de empréstimos em aberto. Devolva um livro para continuar.';
  }
  return err.message;
}

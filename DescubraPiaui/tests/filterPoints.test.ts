import { describe, expect, it } from 'vitest';
import { filterPoints } from '@/lib/filterPoints';
import { isInScope } from '@/types';
import { samplePoints } from './fixtures';

const published = samplePoints.filter(p => p.published);
const ids = (query: string, category = '') => filterPoints(published, query, category).map(p => p.id);

describe('filtro e busca de pontos', () => {
  it('sem busca e sem categoria devolve todos', () => {
    expect(ids('')).toEqual(['1', '2', '3']);
  });

  it.each([
    ['título', 'potycabana', ['2']],
    ['descrição', 'areia', ['3']],
    ['bairro', 'noivos', ['2']],
    ['cidade informada', 'luís correia', ['3']],
    ['cidade padrão (Teresina)', 'teresina', ['1', '2']],
    ['endereço', 'areolino', ['1']],
  ])('busca por %s', (_campo, query, expected) => {
    expect(ids(query)).toEqual(expected);
  });

  it('ignora maiúsculas e espaços nas pontas', () => {
    expect(ids('  MUSEU  ')).toEqual(['1']);
  });

  it('filtra por categoria', () => {
    expect(ids('', 'parque')).toEqual(['2']);
  });

  it('combina busca e categoria', () => {
    expect(ids('praia', 'praia')).toEqual(['3']);
    expect(ids('praia', 'museu')).toEqual([]);
  });

  it('devolve lista vazia quando nada combina', () => {
    expect(ids('inexistente')).toEqual([]);
  });

  it('não altera a lista original', () => {
    const copy = [...published];
    filterPoints(published, 'museu', 'museu');
    expect(published).toEqual(copy);
  });

  it('separa Teresina do restante do estado (abas)', () => {
    expect(published.filter(p => isInScope(p, 'teresina')).map(p => p.id)).toEqual(['1', '2']);
    expect(published.filter(p => isInScope(p, 'piaui')).map(p => p.id)).toEqual(['3']);
  });
});

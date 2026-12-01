import { describe, expect, it } from 'vitest';
import { validatePoint } from '@/lib/validatePoint';

const valid = {
  title: 'Ponto', description: 'Descrição', category: 'museu', address: 'Rua A',
  latitude: -5.1, longitude: -42.8, published: true,
};

const errorsOf = (body: unknown, options?: { partial?: boolean }) => {
  const result = validatePoint(body, options);
  return result.ok ? [] : result.errors;
};

describe('validação de pontos: campos obrigatórios', () => {
  it('aceita um ponto completo', () => {
    expect(validatePoint(valid).ok).toBe(true);
  });

  it.each(['title', 'description', 'category', 'address'])('exige o campo %s', field => {
    for (const value of [undefined, '', '   ', 10, null]) {
      expect(errorsOf({ ...valid, [field]: value }).join(' ')).toContain(`"${field}"`);
    }
  });

  it('recusa categoria desconhecida', () => {
    expect(errorsOf({ ...valid, category: 'shopping' })).toContain('Categoria inválida.');
  });

  it.each([null, undefined, 'texto', 5, []])('recusa corpo que não é objeto: %j', body => {
    expect(validatePoint(body).ok).toBe(false);
  });
});

describe('validação de pontos: latitude e longitude', () => {
  it.each(['latitude', 'longitude'])('exige número em %s', field => {
    for (const value of ['-5.1', '', true, {}, NaN, Infinity]) {
      expect(errorsOf({ ...valid, [field]: value }).join(' ')).toContain(`"${field}"`);
    }
  });

  it.each([['latitude', 90.1], ['latitude', -90.1], ['longitude', 180.1], ['longitude', -180.1]])(
    'recusa %s fora do intervalo (%s)', (field, value) => {
      expect(validatePoint({ ...valid, [field]: value }).ok).toBe(false);
    },
  );

  it('aceita os limites e o zero', () => {
    expect(validatePoint({ ...valid, latitude: 90, longitude: -180 }).ok).toBe(true);
    expect(validatePoint({ ...valid, latitude: 0, longitude: 0 }).ok).toBe(true);
  });

  it('só aceita null (apagar coordenada) na edição', () => {
    expect(validatePoint({ ...valid, latitude: null }).ok).toBe(false);
    expect(validatePoint({ latitude: null }, { partial: true }).ok).toBe(true);
  });
});

describe('validação de pontos: demais regras', () => {
  it('na edição valida só o que foi enviado', () => {
    expect(validatePoint({ title: 'Novo' }, { partial: true }).ok).toBe(true);
    expect(validatePoint({ title: '' }, { partial: true }).ok).toBe(false);
  });

  it('descarta campos desconhecidos e controlados pelo servidor', () => {
    const result = validatePoint({ ...valid, id: '999', createdAt: 'x', admin: true });
    expect(result.ok && Object.keys(result.data)).not.toEqual(expect.arrayContaining(['id']));
    expect(result.ok && result.data).not.toHaveProperty('admin');
    expect(result.ok && result.data).not.toHaveProperty('createdAt');
  });

  it('remove espaços nas pontas', () => {
    const result = validatePoint({ ...valid, title: '  Ponto  ' });
    expect(result.ok && result.data.title).toBe('Ponto');
  });

  it.each([
    ['published', 'true'],
    ['phone', 123],
    ['imageIds', 'abc'],
    ['imageIds', ['"><script>']],
  ])('recusa %s com tipo ou conteúdo inválido', (field, value) => {
    expect(validatePoint({ ...valid, [field]: value }).ok).toBe(false);
  });
});

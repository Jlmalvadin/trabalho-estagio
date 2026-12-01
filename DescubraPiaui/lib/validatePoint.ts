import { TouristPoint, CATEGORIES } from '@/types';

const REQUIRED_FIELDS = ['title', 'description', 'category', 'address'] as const;
const OPTIONAL_FIELDS = ['subtitle', 'descriptionLong', 'neighborhood', 'city', 'cep', 'phone', 'schedule'] as const;
const COORDINATES = [
  { field: 'latitude', limit: 90 },
  { field: 'longitude', limit: 180 },
] as const;

// Na edição, coordenada null significa "apagar o valor"
export type PointInput = Partial<Omit<TouristPoint, 'latitude' | 'longitude'>> & {
  latitude?: number | null;
  longitude?: number | null;
};

type ValidationResult =
  | { ok: true; data: PointInput }
  | { ok: false; errors: string[] };

// Valida o corpo de POST (completo) e PUT (partial). Campos desconhecidos são descartados.
export function validatePoint(body: unknown, { partial = false } = {}): ValidationResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, errors: ['O corpo deve ser um objeto JSON.'] };
  }

  const input = body as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const field of REQUIRED_FIELDS) {
    const value = input[field];
    if (value === undefined && partial) continue;
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`O campo "${field}" é obrigatório.`);
    } else {
      data[field] = value.trim();
    }
  }

  if (typeof data.category === 'string' && !CATEGORIES.some(c => c.value === data.category)) {
    errors.push('Categoria inválida.');
  }

  for (const field of OPTIONAL_FIELDS) {
    const value = input[field];
    if (value === undefined) continue;
    if (typeof value !== 'string') errors.push(`O campo "${field}" deve ser texto.`);
    else data[field] = value.trim();
  }

  for (const { field, limit } of COORDINATES) {
    const value = input[field];
    if (value === undefined) continue;
    if (value === null && partial) data[field] = null;
    else if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit) {
      errors.push(`O campo "${field}" deve ser um número entre -${limit} e ${limit}.`);
    } else {
      data[field] = value;
    }
  }

  if (input.imageIds !== undefined) {
    const ids = input.imageIds;
    if (Array.isArray(ids) && ids.every(id => typeof id === 'string' && /^[\w-]+$/.test(id))) {
      data.imageIds = ids;
    } else {
      errors.push('O campo "imageIds" deve ser uma lista de IDs do Google Drive.');
    }
  }

  if (input.published !== undefined) {
    if (typeof input.published !== 'boolean') errors.push('O campo "published" deve ser verdadeiro ou falso.');
    else data.published = input.published;
  }

  return errors.length ? { ok: false, errors } : { ok: true, data: data as PointInput };
}

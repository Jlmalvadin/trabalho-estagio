import { TouristPoint, getPointCity } from '@/types';

const normalize = (text: string) => text.trim().toLowerCase();

// Endereço completo: logradouro, bairro, cidade, estado e CEP, sem repetir partes
export function formatFullAddress(
  point: Pick<TouristPoint, 'address' | 'neighborhood' | 'city' | 'cep'>,
): string {
  const parts = point.address?.trim() ? [point.address.trim()] : [];
  const written = new Set((point.address ?? '').split(',').map(normalize));

  for (const part of [point.neighborhood, getPointCity(point)]) {
    if (part?.trim() && !written.has(normalize(part))) {
      parts.push(part.trim());
      written.add(normalize(part));
    }
  }

  const address = `${parts.join(', ')} - PI`;
  return point.cep?.trim() ? `${address}, CEP ${point.cep.trim()}` : address;
}

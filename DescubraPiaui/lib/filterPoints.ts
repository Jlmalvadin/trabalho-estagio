import { TouristPoint, getPointCity } from '@/types';

// Filtro por texto (nome, descrição, bairro, cidade, endereço) e categoria
export function filterPoints(points: TouristPoint[], query: string, category: string): TouristPoint[] {
  const term = query.trim().toLowerCase();

  return points.filter(point => {
    const matchesSearch = term === '' || [
      point.title,
      point.description,
      point.neighborhood,
      getPointCity(point),
      point.address,
    ].some(field => field?.toLowerCase().includes(term));

    return matchesSearch && (category === '' || point.category === category);
  });
}

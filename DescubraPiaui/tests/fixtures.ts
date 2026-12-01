import { TouristPoint } from '@/types';

export function point(overrides: Partial<TouristPoint> = {}): TouristPoint {
  return {
    id: '1',
    title: 'Museu do Piauí',
    description: 'Acervo histórico do estado.',
    category: 'museu',
    address: 'Rua Areolino de Abreu',
    neighborhood: 'Centro',
    latitude: -5.0898,
    longitude: -42.8176,
    imageIds: [],
    published: true,
    ...overrides,
  };
}

export const samplePoints: TouristPoint[] = [
  point(),
  point({ id: '2', title: 'Parque Potycabana', description: 'Área de lazer.', category: 'parque', address: 'Av. Raul Lopes', neighborhood: 'Noivos' }),
  point({ id: '3', title: 'Praia de Atalaia', description: 'Faixa extensa de areia.', category: 'praia', address: 'Praia de Atalaia', neighborhood: undefined, city: 'Luís Correia' }),
  point({ id: '4', title: 'Rascunho secreto', description: 'Ainda não publicado.', published: false }),
];

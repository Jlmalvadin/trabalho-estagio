// Leitura e estatísticas para pontos turísticos (server-side)
import fs from 'fs';
import path from 'path';
import { TouristPoint, CATEGORIES } from '@/types';

const DATA_PATH = path.resolve(process.cwd(), 'data/points.json');

function readPoints(): TouristPoint[] {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error("Erro ao ler points.json, retornando array vazio.", error);
    return [];
  }
}

export function getPoints({ all = false } = {}): TouristPoint[] {
  const points = readPoints();
  return all ? points : points.filter(p => p.published);
}

export function getPointById(id: string): TouristPoint | undefined {
  return readPoints().find(p => p.id === id);
}

export function getPointsStats() {
  const points = readPoints();
  const total = points.length;
  const categories = CATEGORIES.map(cat => ({
    value: cat.value,
    label: cat.label,
    count: points.filter(p => p.category === cat.value).length,
  }));
  return { total, categories };
}
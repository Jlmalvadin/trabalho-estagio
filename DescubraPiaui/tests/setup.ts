import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, expect, vi } from 'vitest';

// Calculado antes de qualquer teste simular process.cwd()
const DATA_FILE = path.join(process.cwd(), 'data', 'points.json');
const hash = () => createHash('sha256').update(readFileSync(DATA_FILE)).digest('hex');
const originalHash = hash();

// Nenhum teste pode acessar a rede: quem precisar de fetch deve criar o próprio mock
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Rede bloqueada nos testes'))));
});

// Cada arquivo de teste confirma que os dados reais não foram alterados
afterAll(() => {
  expect(hash(), 'data/points.json foi alterado pelos testes').toBe(originalHash);
});

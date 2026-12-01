// Testa os handlers da API usando uma cópia temporária dos dados
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { geocodeAddress } from '@/lib/geocode';
import { samplePoints } from './fixtures';

vi.mock('@/lib/geocode', () => ({ geocodeAddress: vi.fn() }));

let dir: string;
let api: typeof import('@/app/api/points/route');

beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'piaui-test-'));
  mkdirSync(path.join(dir, 'data'));
  writeFileSync(path.join(dir, 'data', 'points.json'), JSON.stringify(samplePoints));
  // A rota resolve data/points.json a partir de process.cwd() ao ser importada
  vi.spyOn(process, 'cwd').mockReturnValue(dir);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.mocked(geocodeAddress).mockReset().mockResolvedValue(null);
  vi.resetModules();
  api = await import('@/app/api/points/route');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const stored = () => JSON.parse(readFileSync(path.join(dir, 'data', 'points.json'), 'utf-8'));

function request(method: string, query = '', body?: unknown, contentType = 'application/json') {
  return new NextRequest(`http://localhost/api/points${query}`, {
    method,
    ...(body === undefined ? {} : {
      body: typeof body === 'string' ? body : JSON.stringify(body),
      headers: { 'content-type': contentType },
    }),
  });
}

const newPoint = {
  title: 'Novo ponto', description: 'Descrição', category: 'parque', address: 'Rua B',
  latitude: -5, longitude: -42, published: false,
};

describe.each([
  ['ligado', 'true'],
  ['desligado', 'false'],
])('leitura pública com MODO_LOCAL %s', (_nome, mode) => {
  beforeEach(() => vi.stubEnv('MODO_LOCAL', mode));

  it('lista apenas os publicados', async () => {
    const response = await api.GET(request('GET'));
    expect(response.status).toBe(200);
    expect((await response.json()).map((p: { id: string }) => p.id)).toEqual(['1', '2', '3']);
  });

  it('filtra por texto e categoria', async () => {
    const response = await api.GET(request('GET', '?q=correia&category=praia'));
    expect((await response.json()).map((p: { id: string }) => p.id)).toEqual(['3']);
  });
});

describe('API com MODO_LOCAL ligado', () => {
  beforeEach(() => vi.stubEnv('MODO_LOCAL', 'true'));

  it('GET ?all=true inclui rascunhos', async () => {
    const response = await api.GET(request('GET', '?all=true'));
    expect(response.status).toBe(200);
    expect(await response.json()).toHaveLength(4);
  });

  it('POST cria o ponto e ignora o id enviado', async () => {
    const response = await api.POST(request('POST', '', { ...newPoint, id: '1' }));
    const created = await response.json();
    expect(response.status).toBe(201);
    expect(created.id).not.toBe('1');
    expect(stored()).toHaveLength(5);
    expect(geocodeAddress).not.toHaveBeenCalled();
  });

  it('POST grava a cidade informada', async () => {
    await api.POST(request('POST', '', { ...newPoint, city: 'Parnaíba' }));
    expect(stored().at(-1)).toMatchObject({ city: 'Parnaíba' });
  });

  it('POST sem coordenadas usa a geocodificação', async () => {
    vi.mocked(geocodeAddress).mockResolvedValue({ lat: -4, lng: -41 });
    const { title, description, category, address } = newPoint;
    const response = await api.POST(request('POST', '', { title, description, category, address }));
    expect(await response.json()).toMatchObject({ latitude: -4, longitude: -41, published: false, imageIds: [] });
    expect(geocodeAddress).toHaveBeenCalledOnce();
  });

  it.each([
    ['campos ausentes', {}],
    ['latitude como texto', { ...newPoint, latitude: '-5' }],
    ['só latitude', { ...newPoint, longitude: undefined }],
    ['JSON quebrado', '{'],
  ])('POST inválido (%s) retorna 400 sem gravar', async (_nome, body) => {
    const response = await api.POST(request('POST', '', body));
    expect(response.status).toBe(400);
    expect(stored()).toHaveLength(4);
  });

  it('POST sem content-type JSON retorna 400', async () => {
    const response = await api.POST(request('POST', '', JSON.stringify(newPoint), 'text/plain'));
    expect(response.status).toBe(400);
  });

  it('PUT atualiza somente os campos enviados', async () => {
    const response = await api.PUT(request('PUT', '', { id: '1', title: 'Alterado' }));
    expect(response.status).toBe(200);
    expect(stored()[0]).toMatchObject({ id: '1', title: 'Alterado', description: samplePoints[0].description, latitude: -5.0898 });
  });

  it('PUT com coordenadas null apaga as duas', async () => {
    await api.PUT(request('PUT', '', { id: '1', latitude: null, longitude: null }));
    expect(stored()[0]).not.toHaveProperty('latitude');
    expect(stored()[0]).not.toHaveProperty('longitude');
  });

  it.each([
    ['sem id', { title: 'x' }, 400],
    ['título vazio', { id: '1', title: '' }, 400],
    ['só uma coordenada apagada', { id: '1', latitude: null }, 400],
    ['id inexistente', { id: '999', title: 'x' }, 404],
  ])('PUT %s é recusado', async (_nome, body, status) => {
    const response = await api.PUT(request('PUT', '', body));
    expect(response.status).toBe(status);
    expect(stored()).toEqual(samplePoints.map(p => JSON.parse(JSON.stringify(p))));
  });

  it('DELETE remove o ponto', async () => {
    const response = await api.DELETE(request('DELETE', '?id=2'));
    expect(response.status).toBe(200);
    expect(stored().map((p: { id: string }) => p.id)).toEqual(['1', '3', '4']);
  });

  it('DELETE sem id ou com id inexistente', async () => {
    expect((await api.DELETE(request('DELETE'))).status).toBe(400);
    expect((await api.DELETE(request('DELETE', '?id=999'))).status).toBe(404);
  });
});

describe.each([
  ['"false"', 'false'],
  ['não definido', undefined],
  ['"1" (valor diferente de "true")', '1'],
])('API com MODO_LOCAL desligado: %s', (_nome, mode) => {
  beforeEach(() => vi.stubEnv('MODO_LOCAL', mode));

  it.each([
    ['GET ?all=true', () => api.GET(request('GET', '?all=true'))],
    ['POST', () => api.POST(request('POST', '', newPoint))],
    ['PUT', () => api.PUT(request('PUT', '', { id: '1', title: 'x' }))],
    ['DELETE', () => api.DELETE(request('DELETE', '?id=1'))],
  ])('%s retorna 403 e não altera os dados', async (_metodo, call) => {
    const before = readFileSync(path.join(dir, 'data', 'points.json'), 'utf-8');
    const response = await call();
    expect(response.status).toBe(403);
    expect(await response.text()).not.toContain('Rascunho secreto');
    expect(readFileSync(path.join(dir, 'data', 'points.json'), 'utf-8')).toBe(before);
  });
});

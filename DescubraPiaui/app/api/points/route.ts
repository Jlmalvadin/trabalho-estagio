import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { TouristPoint } from '@/types';
import { geocodeAddress } from '@/lib/geocode';
import { isLocalMode } from '@/lib/localMode';
import { validatePoint } from '@/lib/validatePoint';

const DATA_FILE = path.join(process.cwd(), 'data', 'points.json');

// Helper para ler pontos do arquivo JSON
async function readPoints(): Promise<TouristPoint[]> {
  try {
    const fileContent = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Erro ao ler pontos:', error);
    return [];
  }
}

// Helper para escrever pontos no arquivo JSON
async function writePoints(points: TouristPoint[]): Promise<void> {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(points, null, 2), 'utf-8');
  } catch (error) {
    console.error('Erro ao escrever pontos:', error);
    throw error;
  }
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function readOnlyResponse() {
  return errorResponse('Operação disponível apenas em modo local.', 403);
}

// Lê o corpo da requisição; exigir JSON impede envio por formulários de outros sites
async function readJsonBody(request: NextRequest): Promise<unknown> {
  if (!request.headers.get('content-type')?.includes('application/json')) return undefined;
  return request.json().catch(() => undefined);
}

// GET - Listar pontos turísticos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    const query = searchParams.get('q')?.toLowerCase();
    const category = searchParams.get('category');

    // Rascunhos só podem ser lidos em modo local
    if (all && !isLocalMode()) return readOnlyResponse();
    
    let points = await readPoints();
    
    // Filtrar apenas pontos publicados (exceto se all=true)
    if (!all) {
      points = points.filter(point => point.published);
    }
    
    // Filtrar por busca
    if (query) {
      points = points.filter(point =>
        point.title.toLowerCase().includes(query) ||
        point.description.toLowerCase().includes(query) ||
        point.neighborhood?.toLowerCase().includes(query) ||
        point.city?.toLowerCase().includes(query) ||
        point.address.toLowerCase().includes(query)
      );
    }
    
    // Filtrar por categoria
    if (category) {
      points = points.filter(point => point.category === category);
    }
    
    return NextResponse.json(points);
  } catch (error) {
    console.error('Erro ao buscar pontos:', error);
    return NextResponse.json({ error: 'Erro ao buscar pontos' }, { status: 500 });
  }
}

// POST - Criar novo ponto turístico
export async function POST(request: NextRequest) {
  if (!isLocalMode()) return readOnlyResponse();

  try {
    const result = validatePoint(await readJsonBody(request));
    if (!result.ok) return errorResponse(result.errors.join(' '), 400);

    const { latitude, longitude, ...data } = result.data;
    if ((latitude === undefined) !== (longitude === undefined)) {
      return errorResponse('Informe latitude e longitude juntas.', 400);
    }

    // Tenta geocodificar se lat/lng não forem fornecidas
    let coordinates = latitude != null && longitude != null ? { latitude, longitude } : {};
    if (latitude === undefined) {
      const geoResult = await geocodeAddress(data.address, data.cep, data.neighborhood, data.city);
      if (geoResult) {
        coordinates = { latitude: geoResult.lat, longitude: geoResult.lng };
      } else {
        console.warn(`Não foi possível geocodificar o endereço para: ${data.address}`);
      }
    }

    const newPoint = {
      imageIds: [],
      published: false,
      ...data,
      ...coordinates,
      id: Date.now().toString(), // ID simples baseado em timestamp
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as TouristPoint;

    const points = await readPoints();
    points.push(newPoint);
    await writePoints(points);

    return NextResponse.json(newPoint, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar ponto:', error);
    return errorResponse('Erro ao criar ponto', 500);
  }
}

// PUT - Atualizar ponto turístico
export async function PUT(request: NextRequest) {
  if (!isLocalMode()) return readOnlyResponse();

  try {
    const body = await readJsonBody(request);
    const result = validatePoint(body, { partial: true });
    if (!result.ok) return errorResponse(result.errors.join(' '), 400);

    const { id } = body as { id?: unknown };
    if (typeof id !== 'string' || id === '') return errorResponse('ID é obrigatório', 400);

    const points = await readPoints();
    const index = points.findIndex(p => p.id === id);
    if (index === -1) return errorResponse('Ponto não encontrado', 404);

    const { latitude, longitude, ...data } = result.data;
    const updated: TouristPoint = { ...points[index], ...data, id, updatedAt: new Date() };

    // null apaga a coordenada; undefined mantém a atual
    if (latitude === null) delete updated.latitude;
    else if (latitude !== undefined) updated.latitude = latitude;
    if (longitude === null) delete updated.longitude;
    else if (longitude !== undefined) updated.longitude = longitude;

    if ((updated.latitude === undefined) !== (updated.longitude === undefined)) {
      return errorResponse('Informe latitude e longitude juntas.', 400);
    }

    // Tenta geocodificar se o endereço mudou e o ponto está sem coordenadas
    if (data.address && updated.latitude === undefined) {
      const geoResult = await geocodeAddress(updated.address, updated.cep, updated.neighborhood, updated.city);
      if (geoResult) {
        updated.latitude = geoResult.lat;
        updated.longitude = geoResult.lng;
      } else {
        console.warn(`Não foi possível geocodificar o endereço atualizado para: ${updated.address}`);
      }
    }

    points[index] = updated;
    await writePoints(points);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar ponto:', error);
    return errorResponse('Erro ao atualizar ponto', 500);
  }
}

// DELETE - Remover ponto turístico
export async function DELETE(request: NextRequest) {
  if (!isLocalMode()) return readOnlyResponse();

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });
    }
    
    const points = await readPoints();
    const filteredPoints = points.filter(p => p.id !== id);
    
    if (filteredPoints.length === points.length) {
      return NextResponse.json({ error: 'Ponto não encontrado' }, { status: 404 });
    }
    
    await writePoints(filteredPoints);
    
    return NextResponse.json({ message: 'Ponto removido com sucesso' });
  } catch (error) {
    console.error('Erro ao remover ponto:', error);
    return NextResponse.json({ error: 'Erro ao remover ponto' }, { status: 500 });
  }
}
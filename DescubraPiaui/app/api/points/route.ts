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
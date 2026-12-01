import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOMINATIM_MIN_INTERVAL, resetNominatimThrottle } from '@/lib/nominatimThrottle';

type Geocode = typeof import('@/lib/geocode');

const fetchMock = vi.fn();
const found = [{ lat: '-5.10', lon: '-42.80', display_name: 'Rua A, Teresina, Piauí, Brasil' }];
const reply = (data: unknown, ok = true) => ({ ok, status: ok ? 200 : 503, statusText: '', json: async () => data });
const urlOf = (call: number) => new URL(fetchMock.mock.calls[call][0]);
let geocode: Geocode;

beforeEach(async () => {
  vi.useFakeTimers(); // relógio simulado: nenhuma espera real
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(Math, 'random').mockReturnValue(0.5); // zera o deslocamento aleatório
  vi.stubEnv('GEOCODING_USER_AGENT', undefined);
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.resetModules();
  resetNominatimThrottle();
  geocode = await import('@/lib/geocode');
});

afterEach(() => {
  vi.useRealTimers();
});

async function run<T>(promise: Promise<T>): Promise<T> {
  await vi.runAllTimersAsync();
  return promise;
}

describe('geocodificação (com mock, sem rede)', () => {
  it('extrai o nome da rua', () => {
    expect(geocode.extractStreetName('Rua Paissandu, Centro')).toBe('Rua Paissandu');
    expect(geocode.extractStreetName('Rua A - S/N')).toBe('Rua A');
    expect(geocode.extractStreetName('')).toBe('');
  });

  it('encontra pelo endereço na cidade padrão', async () => {
    fetchMock.mockResolvedValue(reply(found));
    await expect(run(geocode.geocodeAddress('Rua A, Centro'))).resolves.toEqual({ lat: -5.1, lng: -42.8 });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(urlOf(0).searchParams.get('q')).toBe('Rua A, Teresina, Piauí, Brasil');
  });

  it('usa a cidade informada', async () => {
    fetchMock.mockResolvedValue(reply(found));
    await run(geocode.geocodeAddress('Rua A', undefined, undefined, 'Parnaíba'));
    expect(urlOf(0).searchParams.get('q')).toContain('Parnaíba');
  });

  it('descarta resultado de fora do Piauí', async () => {
    fetchMock.mockResolvedValue(reply([{ lat: '1', lon: '2', display_name: 'Rua A, Recife, Pernambuco' }]));
    await expect(run(geocode.geocodeAddress('Rua A'))).resolves.toBeNull();
  });

  it('tenta o CEP quando o endereço falha', async () => {
    fetchMock.mockResolvedValueOnce(reply([])).mockResolvedValueOnce(reply(found));
    await expect(run(geocode.geocodeAddress('Rua A', '64000-000'))).resolves.toEqual({ lat: -5.1, lng: -42.8 });
    expect(urlOf(1).searchParams.get('postalcode')).toBe('64000000');
  });

  it('não consulta CEP incompleto e tenta o bairro', async () => {
    fetchMock.mockResolvedValueOnce(reply([])).mockResolvedValueOnce(reply(found));
    await run(geocode.geocodeAddress('Rua A', '640', 'Centro'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(urlOf(1).searchParams.get('q')).toBe('Centro, Teresina, PI, Brasil');
  });

  it('segue adiante em erro HTTP ou de rede', async () => {
    fetchMock.mockResolvedValueOnce(reply(null, false)).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(reply(found));
    await expect(run(geocode.geocodeAddress('Rua A', '64000000', 'Centro'))).resolves.not.toBeNull();
  });

  it('retorna null quando todas as tentativas falham', async () => {
    fetchMock.mockResolvedValue(reply([]));
    await expect(run(geocode.geocodeAddress('Rua A', '64000000', 'Centro'))).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('sem dados não faz nenhuma consulta', async () => {
    await expect(run(geocode.geocodeAddress())).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envia User-Agent genérico por padrão', async () => {
    fetchMock.mockResolvedValue(reply(found));
    await run(geocode.geocodeAddress('Rua A'));
    expect(fetchMock.mock.calls[0][1].headers['User-Agent']).toBe('DescubraPiaui/1.0');
  });

  it('permite definir o User-Agent por variável de ambiente', async () => {
    vi.stubEnv('GEOCODING_USER_AGENT', 'AgenteDeTeste/2.0');
    vi.resetModules();
    const custom: Geocode = await import('@/lib/geocode');
    fetchMock.mockResolvedValue(reply(found));
    await run(custom.geocodeAddress('Rua A'));
    expect(fetchMock.mock.calls[0][1].headers['User-Agent']).toBe('AgenteDeTeste/2.0');
  });

  it('processa em lote informando o progresso', async () => {
    fetchMock.mockResolvedValue(reply(found));
    const progress = vi.fn();
    const results = await run(geocode.geocodeBatch([{ address: 'Rua A' }, { address: 'Rua B' }], progress));
    expect(results).toHaveLength(2);
    expect(progress.mock.calls).toEqual([[1, 2], [2, 2]]);
  });
});

describe('intervalo global do Nominatim (relógio simulado)', () => {
  let times: number[];

  beforeEach(() => {
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    times = [];
    fetchMock.mockImplementation(async () => {
      times.push(Date.now());
      return reply([]);
    });
  });

  const gaps = () => times.slice(1).map((time, i) => time - times[i]);

  it('o intervalo configurado é de pelo menos 1100 ms', () => {
    expect(NOMINATIM_MIN_INTERVAL).toBeGreaterThanOrEqual(1100);
  });

  it('a primeira requisição não espera', async () => {
    const start = Date.now();
    const pending = geocode.geocodeAddress('Rua A');
    await vi.advanceTimersByTimeAsync(0);
    expect(times).toEqual([start]);
    await pending;
  });

  it('só libera a segunda requisição ao completar 1100 ms', async () => {
    const pending = geocode.geocodeAddress('Rua A', '64000000');
    await vi.advanceTimersByTimeAsync(1099);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await pending;
  });

  it('vale entre as tentativas por endereço, CEP e bairro', async () => {
    await run(geocode.geocodeAddress('Rua A', '64000000', 'Centro'));
    expect(gaps()).toEqual([1100, 1100]);
  });

  it('vale entre chamadas simultâneas e independentes', async () => {
    await run(Promise.all([
      geocode.geocodeAddress('Rua A'),
      geocode.geocodeAddress(undefined, '64000000'),
      geocode.geocodeAddress(undefined, undefined, 'Centro'),
      geocode.geocodeBatch([{ address: 'Rua B' }, { address: 'Rua C' }]),
    ]));
    expect(times).toHaveLength(5);
    expect(Math.min(...gaps())).toBeGreaterThanOrEqual(1100);
  });

  it('é compartilhado entre cargas diferentes do módulo', async () => {
    await run(geocode.geocodeAddress('Rua A'));
    vi.resetModules();
    const other: Geocode = await import('@/lib/geocode');
    await run(other.geocodeAddress('Rua B'));
    expect(gaps()).toEqual([1100]);
  });

  it('espera apenas o tempo que falta', async () => {
    await run(geocode.geocodeAddress('Rua A'));
    await vi.advanceTimersByTimeAsync(700);
    await run(geocode.geocodeAddress('Rua B'));
    expect(gaps()).toEqual([1100]);
  });

  it('não espera se o intervalo já passou', async () => {
    await run(geocode.geocodeAddress('Rua A'));
    await vi.advanceTimersByTimeAsync(5000);
    await run(geocode.geocodeAddress('Rua B'));
    expect(gaps()).toEqual([5000]);
  });

  it('continua funcionando depois de um erro de rede', async () => {
    fetchMock.mockImplementationOnce(async () => {
      times.push(Date.now());
      throw new Error('offline');
    });
    await run(geocode.geocodeAddress('Rua A', '64000000'));
    expect(gaps()).toEqual([1100]);
  });
});


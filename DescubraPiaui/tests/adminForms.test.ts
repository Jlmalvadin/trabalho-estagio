// @vitest-environment jsdom
// Componentes do admin: exclusão na lista e campo cidade no novo ponto
import { act, createElement } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DeletePointButton from '@/app/admin/points/DeletePointButton';
import NewPointPage from '@/app/admin/points/new/page';

const router = { refresh: vi.fn(), push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const fetchMock = vi.fn();
const reply = (status: number, body: unknown = {}) => ({ ok: status < 400, status, json: async () => body });
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  router.refresh.mockReset();
  router.push.mockReset();
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

describe('botão Excluir', () => {
  const button = () => container.querySelector('button') as HTMLButtonElement;
  const click = () => act(async () => button().click());

  beforeEach(() => {
    act(() => root.render(createElement(DeletePointButton, { id: '7 &x', title: 'Parque de Teste' })));
  });

  it('pede confirmação com o nome do ponto', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await click();
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('Parque de Teste'));
  });

  it('não chama a API quando a pessoa cancela', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await click();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('confirmado: chama DELETE com o id codificado e atualiza a lista', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fetchMock.mockResolvedValue(reply(200));
    await click();
    expect(fetchMock).toHaveBeenCalledWith('/api/points?id=7%20%26x', { method: 'DELETE' });
    expect(router.refresh).toHaveBeenCalledOnce();
    expect(button().disabled).toBe(true);
  });

  it('mostra o erro da API (403 fora do modo local) e permite tentar de novo', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fetchMock.mockResolvedValue(reply(403, { error: 'Operação disponível apenas em modo local.' }));
    await click();
    expect(container.querySelector('[role=alert]')?.textContent).toContain('apenas em modo local');
    expect(router.refresh).not.toHaveBeenCalled();
    expect(button().disabled).toBe(false);
  });

  it('mostra o erro de rede', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fetchMock.mockRejectedValue(new Error('offline'));
    await click();
    expect(container.querySelector('[role=alert]')?.textContent).toContain('offline');
  });
});

describe('formulário de novo ponto: campo cidade', () => {
  function type(id: string, value: string) {
    const field = container.querySelector(`#${id}`) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set;
    act(() => {
      setter?.call(field, value);
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
  }

  async function submitWithCity(city: string) {
    vi.useFakeTimers(); // evita o redirecionamento agendado após salvar
    fetchMock.mockResolvedValue(reply(201));
    act(() => root.render(createElement(NewPointPage)));
    type('title', 'Ponto');
    type('description', 'Descrição');
    type('category', 'museu');
    type('address', 'Rua A');
    type('city', city);
    await act(async () => {
      container.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    return JSON.parse(fetchMock.mock.calls[0][1].body);
  }

  it('envia a cidade informada, sem espaços nas pontas', async () => {
    expect((await submitWithCity('  Parnaíba ')).city).toBe('Parnaíba');
  });

  it('em branco não envia cidade (o ponto fica em Teresina)', async () => {
    expect(await submitWithCity('   ')).not.toHaveProperty('city');
  });
});

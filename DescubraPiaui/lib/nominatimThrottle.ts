// Limite global de chamadas ao Nominatim (política de uso: no máximo 1 requisição por segundo)
export const NOMINATIM_MIN_INTERVAL = 1100; // ms entre o início de duas requisições

interface ThrottleState {
  lastCall: number; // timestamp da última requisição liberada
  queue: Promise<void>; // fila que serializa chamadas simultâneas
}

// Guardado em globalThis para valer mesmo se o módulo for carregado mais de uma vez no processo
const globalStore = globalThis as typeof globalThis & { __nominatimThrottle?: ThrottleState };

function state(): ThrottleState {
  globalStore.__nominatimThrottle ??= { lastCall: -Infinity, queue: Promise.resolve() };
  return globalStore.__nominatimThrottle;
}

// Aguarda a vez de fazer uma requisição
export function waitForNominatimSlot(): Promise<void> {
  const throttle = state();
  throttle.queue = throttle.queue.then(async () => {
    // O teto evita espera longa caso o relógio do sistema volte no tempo
    const wait = Math.min(throttle.lastCall + NOMINATIM_MIN_INTERVAL - Date.now(), NOMINATIM_MIN_INTERVAL);
    if (wait > 0) await new Promise<void>(resolve => setTimeout(resolve, wait));
    throttle.lastCall = Date.now();
  });
  return throttle.queue;
}

// Zera o controle (usado nos testes)
export function resetNominatimThrottle(): void {
  delete globalStore.__nominatimThrottle;
}

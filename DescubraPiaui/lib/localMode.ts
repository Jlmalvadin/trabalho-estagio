// Modo local: libera o admin, a escrita na API e a leitura de rascunhos.
// Sem a variável (padrão), o site é somente leitura.
export function isLocalMode(): boolean {
  return process.env.MODO_LOCAL === 'true';
}

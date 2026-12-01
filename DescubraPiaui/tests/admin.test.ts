import { describe, expect, it, vi } from 'vitest';
import AdminLayout from '@/app/admin/layout';
import AdminPage from '@/app/admin/page';

// notFound() e redirect() do Next sinalizam o resultado lançando um erro com "digest"
const digestOf = (run: () => unknown): string => {
  try {
    run();
  } catch (error) {
    return (error as { digest: string }).digest;
  }
  return '';
};

describe('admin somente em modo local', () => {
  it('modo local: /admin redireciona para o dashboard', () => {
    vi.stubEnv('MODO_LOCAL', 'true');
    expect(digestOf(() => AdminPage())).toContain('/admin/dashboard');
    expect(AdminLayout({ children: 'conteúdo' })).toBe('conteúdo');
  });

  it('fora do modo local: /admin e as telas internas retornam 404', () => {
    vi.stubEnv('MODO_LOCAL', 'false');
    expect(digestOf(() => AdminPage())).toContain('404');
    expect(digestOf(() => AdminLayout({ children: 'conteúdo' }))).toContain('404');
  });
});

import { notFound } from 'next/navigation';
import { isLocalMode } from '@/lib/localMode';

// Avalia o modo local a cada requisição
export const dynamic = 'force-dynamic';

// O painel administrativo só existe em modo local
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!isLocalMode()) notFound();
  return children;
}

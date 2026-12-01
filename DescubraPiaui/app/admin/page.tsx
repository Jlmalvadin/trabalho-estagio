// Página inicial do painel admin
import { notFound, redirect } from 'next/navigation';
import { isLocalMode } from '@/lib/localMode';

export default function AdminPage() {
  // Fora do modo local o painel não existe
  if (!isLocalMode()) notFound();

  // Em modo local vai direto ao dashboard (o login depende do Firebase, ainda não configurado)
  redirect('/admin/dashboard');
}

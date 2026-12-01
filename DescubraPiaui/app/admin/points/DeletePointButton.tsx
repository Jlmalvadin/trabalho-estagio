'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeletePointButton({ id, title }: Readonly<{ id: string; title: string }>) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!window.confirm(`Excluir o ponto "${title}"? Essa ação não pode ser desfeita.`)) return;

    setDeleting(true);
    setError('');
    try {
      const response = await fetch(`/api/points?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Erro ${response.status}`);
      }
      router.refresh(); // recarrega a lista sem o ponto excluído
    } catch (err) {
      setError('Erro ao excluir: ' + (err instanceof Error ? err.message : ''));
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        aria-label={`Excluir ${title}`}
        className="text-red-600 hover:text-red-900 disabled:opacity-50 cursor-pointer"
      >
        {deleting ? 'Excluindo...' : 'Excluir'}
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </>
  );
}

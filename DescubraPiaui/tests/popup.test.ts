// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { escapeHtml } from '@/lib/escapeHtml';
import { createPopupContent } from '@/lib/popupContent';
import { point } from './fixtures';

const PAYLOAD = '<img src=x onerror="alert(1)"><script>alert(2)</script>';
const QUOTES = `"' onmouseover='alert(3)`;

function render(overrides: Parameters<typeof point>[0] = {}) {
  const container = document.createElement('div');
  container.innerHTML = createPopupContent(point(overrides));
  return container;
}

describe('escapeHtml', () => {
  it('escapa os cinco caracteres especiais', () => {
    expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('mantém texto comum com acentos', () => {
    expect(escapeHtml('Piauí, São João')).toBe('Piauí, São João');
  });

  it('trata valores vazios', () => {
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(null)).toBe('');
  });
});

describe('popup do mapa contra XSS', () => {
  it.each(['title', 'subtitle', 'description', 'phone', 'schedule', 'neighborhood', 'city'] as const)(
    'não cria elementos a partir do campo %s', field => {
      const popup = render({ [field]: PAYLOAD });
      expect(popup.querySelector('script')).toBeNull();
      expect(popup.querySelector('img')).toBeNull();
      expect(popup.textContent).toContain('<img src=x');
    },
  );

  it('não permite sair de um atributo usando aspas', () => {
    const popup = render({ title: QUOTES, phone: QUOTES, imageIds: [QUOTES] });
    for (const element of popup.querySelectorAll('*')) {
      expect(element.getAttribute('onerror')).toBeNull();
      expect(element.getAttribute('onclick')).toBeNull();
      expect(element.getAttribute('onmouseover') ?? '').not.toContain('alert');
    }
    expect(popup.querySelector('img')?.getAttribute('alt')).toBe(QUOTES);
  });

  it('mantém a imagem apontando para o Google Drive', () => {
    const src = render({ imageIds: ['abc&x="'] }).querySelector('img')?.getAttribute('src');
    expect(new URL(src as string).hostname).toBe('drive.google.com');
  });

  it('os links externos vão para o Google Maps com segurança', () => {
    const links = [...render({ title: QUOTES }).querySelectorAll('a[target="_blank"]')];
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\/www\.google\.com\/maps\//);
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });

  it('exibe o conteúdo normal do ponto', () => {
    const popup = render({ phone: '(86) 3221-0000' });
    expect(popup.querySelector('h3')?.textContent?.trim()).toBe('Museu do Piauí');
    expect(popup.textContent).toContain('Centro, Teresina');
    expect(popup.querySelector('a[href^="tel:"]')?.textContent).toBe('(86) 3221-0000');
  });
});

// HTML do popup dos marcadores, separado do Map para poder ser testado sem o Leaflet
import { TouristPoint, CATEGORIES, getPointCity } from '@/types';
import { getDriveImageUrl } from '@/lib/driveUtils';
import { escapeHtml } from '@/lib/escapeHtml';
import { formatFullAddress } from '@/lib/formatAddress';

// Cor de cada categoria (marcador e ícone do popup)
export function getCategoryColor(category: string): string {
  switch (category) {
    case 'museu': return '#9b59b6'; // Purple
    case 'parque': return '#2ecc71'; // Green
    case 'monumento': return '#f1c40f'; // Yellow
    case 'igreja': return '#e74c3c'; // Red
    case 'praça': return '#34495e'; // Dark Blue/Grey
    case 'centro-cultural': return '#e67e22'; // Orange
    case 'praia': return '#00b4d8'; // Cyan
    case 'natureza': return '#27ae60'; // Dark Green
    case 'sitio-arqueologico': return '#a0522d'; // Brown
    case 'centro-historico': return '#c0392b'; // Dark Red
    default: return '#3498db'; // Default blue
  }
}

// Criar conteúdo do popup
export function createPopupContent(point: TouristPoint): string {
  // Todo texto vindo dos dados é escapado antes de entrar no HTML
  const title = escapeHtml(point.title);
  const destination = `${Number(point.latitude)},${Number(point.longitude)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.title}, ${getPointCity(point)}, PI`)}`;

  const imageHtml = point.imageIds && point.imageIds.length > 0
    ? `<img class="popup-image"
        src="${escapeHtml(getDriveImageUrl(encodeURIComponent(point.imageIds[0]), 'medium'))}" 
        alt="${title}"
        style="width: 100%; height: 160px; object-fit: cover; border-radius: 8px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);"
        loading="lazy"
      />`
    : `<div class="popup-image" style="width: 100%; height: 160px; background: linear-gradient(135deg, #3498db, #2ecc71); border-radius: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; font-size: 48px; color: white;">
        ${CATEGORIES.find(c => c.value === point.category)?.icon || '📍'}
      </div>`;

  const category = CATEGORIES.find(c => c.value === point.category);

  return `
    <div class="popup-content" style="font-family: 'Inter', sans-serif; padding: 5px; color: #333;">
      ${imageHtml}
      
      <div style="margin-bottom: 10px;">
        <h3 style="color: #2c3e50; margin: 0 0 4px 0; font-size: 1.2em; font-weight: 700; line-height: 1.3;">
          ${title}
        </h3>
        ${point.subtitle ? `<p style="color: #7f8c8d; font-size: 0.9em; margin: 0 0 8px 0; font-weight: 500;">${escapeHtml(point.subtitle)}</p>` : ''}
      </div>

      <div style="background: #f9f9f9; padding: 10px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #eee;">
        ${category ? `
          <p style="margin: 6px 0; font-size: 0.85em; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.1em; color: ${getCategoryColor(category.value)};">${category.icon}</span>
            <span><strong>Categoria:</strong> ${category.label}</span>
          </p>
        ` : ''}
        
        <p style="margin: 6px 0; font-size: 0.85em; display: flex; align-items: center; gap: 8px;">
          <span style="color: #7f8c8d;">&#x1F4CD;</span>
          <span><strong>Endereço:</strong> ${escapeHtml(formatFullAddress(point))}</span>
        </p>
        
        ${point.phone ? `
          <p style="margin: 6px 0; font-size: 0.85em; display: flex; align-items: center; gap: 8px;">
            <span style="color: #2ecc71;">&#x260E;</span>
            <span><strong>Telefone:</strong> <a href="tel:${escapeHtml(point.phone)}" style="color: #2ecc71; text-decoration: none;">${escapeHtml(point.phone)}</a></span>
          </p>
        ` : ''}
        
        ${point.schedule ? `
          <p style="margin: 6px 0; font-size: 0.85em; display: flex; align-items: center; gap: 8px;">
            <span style="color: #f39c12;">&#x23F1;</span>
            <span><strong>Horário:</strong> ${escapeHtml(point.schedule)}</span>
          </p>
        ` : ''}
      </div>
      
      <p style="margin: 12px 0 8px 0; color: #555; font-size: 0.9em; line-height: 1.5;">
        ${escapeHtml(point.description)}
      </p>
      
      <div style="display: flex; gap: 10px; margin-top: 15px;">
        <a
          href="${escapeHtml(directionsUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          style="
            text-decoration: none;
            flex: 1;
            background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
            color: white !important;
            border: none;
            padding: 10px 15px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.9em;
            transition: all 0.2s;
            box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          "
          onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 16px rgba(52, 152, 219, 0.4)'"
          onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(52, 152, 219, 0.3)'"
        >
          <svg style="width:16px; height:16px; margin-right: 6px;" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-4.418 0-8 3.582-8 8 0 4.218 5.61 10.592 7.234 12.38.384.41.986.41 1.37 0 1.624-1.788 7.234-8.162 7.234-12.38 0-4.418-3.582-8-8-8zm0 11.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/></svg>
          Como chegar
        </a>
        
        <a
          href="${escapeHtml(searchUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          style="
            display: flex;
            align-items: center;
            background: white;
            color: #555 !important;
            border: 1px solid #bdc3c7;
            padding: 10px 15px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.9em;
            transition: all 0.2s;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          "
          onmouseover="this.style.borderColor='#3498db'; this.style.color='#3498db'; this.style.boxShadow='0 4px 8px rgba(0,0,0,0.15)'"
          onmouseout="this.style.borderColor='#bdc3c7'; this.style.color='#555'; this.style.boxShadow='0 2px 5px rgba(0,0,0,0.1)'"
          title="Ver no Google Maps"
        >
          <svg style="width:16px; height:16px;" fill="currentColor" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        </a>
      </div>
    </div>
  `;
}

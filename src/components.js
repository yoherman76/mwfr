export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export function perksList(perks, includeDescriptions = false) {
  return `
    <ol class="perk-slots">
      ${perks.perks.map((name, index) => `
        <li><span>Ventaja ${index + 1}</span><div><b>${name}</b>${includeDescriptions ? ` · ${perks.roles[index]}` : ''}</div></li>
      `).join('')}
    </ol>`;
}

export function sourceLink(url, label, className = 'source-link') {
  return `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`;
}

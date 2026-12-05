import catalog from '../assets/locales.json';

export function text(locale, key, value = '') {
  const messages = catalog[locale] || catalog['zh-CN'];
  return messages[key].replace(/\{(?:name|n)\}/g, () => String(value));
}

export function translateControls(doc, locale) {
  doc.documentElement.lang = locale || 'zh-CN';
  for (const node of doc.querySelectorAll('[data-text]')) {
    node.textContent = text(locale, node.dataset.text);
  }
  for (const node of doc.querySelectorAll('[data-label]')) {
    node.setAttribute('aria-label', text(locale, node.dataset.label));
  }
  doc.getElementById('utility').title = text(locale, 'menu');
}

export function isContactCtaLabel(label) {
  if (typeof label !== 'string') return false;

  const text = label.trim().replace(/\s+/g, ' ').toLowerCase();
  return text === 'start your space transformation' || text === 'book a free consultation';
}

export function openConsultationModal() {
  window.dispatchEvent(new Event('open-consultation-modal'));
}

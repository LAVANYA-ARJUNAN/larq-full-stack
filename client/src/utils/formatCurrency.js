export const formatCurrency = (amount) => {
  const numeric = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(numeric);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getColorHex = (colorName = '') => {
  const lower = colorName.toLowerCase();
  if (lower.includes('obsidian') || lower.includes('black')) return '#121212';
  if (lower.includes('alabaster') || lower.includes('white')) return '#f4f4f0';
  if (lower.includes('slate') || lower.includes('charcoal')) return '#4a4e54';
  if (lower.includes('stone') || lower.includes('gray') || lower.includes('grey')) return '#9ca3af';
  if (lower.includes('navy') || lower.includes('blue')) return '#1e3a5f';
  if (lower.includes('sage') || lower.includes('green')) return '#4b6052';
  return '#262626';
};

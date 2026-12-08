// Choices offered in the editor toolbar. The server only keeps formatting from these lists,
// so the site always stays readable and consistent.

export const EDITOR_FONTS = [
  { label: 'Default (Newsreader)', value: '' },
  { label: 'Sans (Inter)', value: 'Inter' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Times New Roman', value: '"Times New Roman"' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Monospace', value: 'monospace' },
];

export const EDITOR_SIZES = [
  { label: 'Size', value: '' },
  { label: 'Small', value: '15px' },
  { label: 'Normal', value: '18px' },
  { label: 'Large', value: '22px' },
  { label: 'Extra large', value: '26px' },
];

export const EDITOR_COLORS = [
  { label: 'Default', value: '' },
  { label: 'Black', value: '#141414' },
  { label: 'Grey', value: '#5a5a5a' },
  { label: 'Rust (site accent)', value: '#b8430f' },
  { label: 'Red', value: '#b3261e' },
  { label: 'Blue', value: '#1f5fa8' },
  { label: 'Green', value: '#2e7d32' },
  { label: 'Purple', value: '#6a3fa0' },
];

export const products = [
  { id: 'cleanser', name: 'Мягкое очищение', description: 'Гель для умывания · 150 мл', price: '2 400 ₽' },
  { id: 'toner', name: 'Тонер-баланс', description: 'Увлажняющий тонер · 120 мл', price: '2 900 ₽' },
  { id: 'cream', name: 'Крем-комфорт', description: 'Восстанавливающий крем · 50 мл', price: '3 600 ₽' },
  { id: 'serum', name: 'Сыворотка света', description: 'Увлажняющая сыворотка · 30 мл', price: '3 200 ₽' },
] as const;

export const brands = [
  { id: 'deal', name: 'DEAL', text: 'Мягкие текстуры для ежедневного ухода.', items: 'Эссенция и крем', alt: 'Персиковая эссенция и крем DEAL на льняной ткани' },
  { id: 'cell', name: 'CELL', text: 'Соберите свой ритуал ухода.', items: 'Сыворотка, эмульсия и крем', alt: 'Сыворотка, эмульсия и крем CELL' },
] as const;

export type Detail = typeof products[number] | typeof brands[number] | 'catalog' | 'journal' | 'about';

export function localDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatMonth(value: string): string {
  return new Date(`${value}-01T12:00:00`).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

export function shiftMonth(value: string, amount: number): string {
  const date = new Date(`${value}-01T12:00:00`);
  date.setMonth(date.getMonth() + amount);
  return localDate(date).slice(0, 7);
}

export function daysInMonth(value: string): number {
  const [year, month] = value.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

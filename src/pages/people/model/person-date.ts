export const displayDate = (value: string) =>
  value.slice(0, 10).split('-').reverse().join('.');

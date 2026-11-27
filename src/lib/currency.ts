export function formatCurrency(value: number | string) {
  return `Rwf ${Number(value).toFixed(2)}`;
}

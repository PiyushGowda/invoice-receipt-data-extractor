const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `₹${inrNumberFormatter.format(safe)}`;
}

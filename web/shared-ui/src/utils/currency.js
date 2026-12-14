/**
 * Formats a numeric amount in Indian Rupees (INR) using the en-IN locale.
 */
export function formatRupee(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return '₹0.00';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatPrice(price: number): string {
  return price.toLocaleString("ar-EG");
}

export function formatRating(rating: number, reviewCount: number): string {
  return `${rating} (${reviewCount})`;
}

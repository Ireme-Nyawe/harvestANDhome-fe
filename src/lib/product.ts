import type { Product } from "@/types/marketplace";

export function productImages(product: Product): string[] {
  return Array.isArray(product.images)
    ? product.images.filter((image): image is string => typeof image === "string" && image.length > 0)
    : [];
}

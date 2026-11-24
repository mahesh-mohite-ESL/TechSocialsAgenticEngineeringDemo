import { Link } from "react-router-dom";
import type { Product } from "../api/types";
import { formatPrice } from "../lib/money";

const CATEGORY_ICONS: Record<string, string> = {
  Accessories: "🔌",
  Audio: "🎧",
  Cameras: "📷",
  Gaming: "🎮",
  Laptops: "💻",
  Phones: "📱",
  "Smart Home": "🏠",
  Wearables: "⌚",
};

export function categoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? "📦";
}

/** FR-12: "Only N left" for 1 to 5 in stock, "Out of stock" for 0, otherwise nothing. */
export function stockLabel(stock: number): string | null {
  if (stock <= 0) return "Out of stock";
  if (stock <= 5) return `Only ${stock} left`;
  return null;
}

export function ProductCard({ product }: { product: Product }) {
  const label = stockLabel(product.stock);
  return (
    <article className="product-card">
      <div className="product-art" aria-hidden="true">
        {categoryIcon(product.category)}
      </div>
      <p className="product-category">{product.category}</p>
      <h2 className="product-name">
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h2>
      <p className="product-description">{product.description}</p>
      <p className="product-price">{formatPrice(product.price_paise)}</p>
      {label && (
        <p className={product.stock > 0 ? "stock-label low" : "stock-label out"}>{label}</p>
      )}
    </article>
  );
}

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

export function ProductCard({ product }: { product: Product }) {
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
    </article>
  );
}

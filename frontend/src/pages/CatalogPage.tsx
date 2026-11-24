import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Product } from "../api/types";
import { ProductCard } from "../components/ProductCard";

export function CatalogPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listProducts()
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <section>
      <h1>Shop electronics</h1>
      {error && (
        <p role="alert" className="error">
          Couldn't load products: {error}
        </p>
      )}
      {!products && !error && <p>Loading products…</p>}
      {products && (
        <>
          <p className="result-count">{products.length} products</p>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

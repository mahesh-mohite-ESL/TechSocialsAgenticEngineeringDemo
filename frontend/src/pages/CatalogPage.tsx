import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../api/client";
import type { ProductSort } from "../api/client";
import type { Product } from "../api/types";
import { ProductCard } from "../components/ProductCard";

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "name", label: "Name (A–Z)" },
  { value: "price_asc", label: "Price (low to high)" },
  { value: "price_desc", label: "Price (high to low)" },
];

export function CatalogPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<ProductSort>("name");

  useEffect(() => {
    api
      .listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    api
      .listProducts({ q: query, category, sort })
      .then((result) => {
        if (!cancelled) setProducts(result);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [query, category, sort]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setQuery(searchText);
  }

  function clearFilters() {
    setSearchText("");
    setQuery("");
    setCategory("");
    setSort("name");
  }

  return (
    <section>
      <h1>Shop electronics</h1>

      <div className="filters">
        <form role="search" className="search-form" onSubmit={submitSearch}>
          <label htmlFor="search">Search products</label>
          <input
            id="search"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="filter-field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="sort">Sort by</label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as ProductSort)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="error">
          Couldn't load products: {error}
        </p>
      )}
      {!products && !error && <p>Loading products…</p>}
      {products && (
        <>
          <p className="result-count" role="status">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
          {products.length === 0 ? (
            <div className="empty-state">
              <p>No products match your search.</p>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

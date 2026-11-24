import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Product } from "../api/types";
import { useSession } from "../auth/AuthContext";
import { formatPrice, parseRupees } from "../lib/money";

function ProductRow({ product, onSaved }: { product: Product; onSaved: (p: Product) => void }) {
  const [price, setPrice] = useState((product.price_paise / 100).toFixed(2));
  const [stock, setStock] = useState(String(product.stock));
  const [status, setStatus] = useState<string | null>(null);

  async function save() {
    const pricePaise = parseRupees(price);
    const stockCount = Number(stock);
    if (pricePaise === null || !Number.isInteger(stockCount) || stockCount < 0) {
      setStatus("Enter a valid price and a whole-number stock of 0 or more");
      return;
    }
    try {
      onSaved(
        await api.adminUpdateProduct(product.id, { price_paise: pricePaise, stock: stockCount }),
      );
      setStatus("Saved");
    } catch (err) {
      setStatus((err as Error).message);
    }
  }

  return (
    <tr>
      <td>{product.id}</td>
      <td>{product.name}</td>
      <td>{product.category}</td>
      <td>
        <label className="visually-hidden" htmlFor={`price-${product.id}`}>
          Price of {product.name} in rupees
        </label>
        <input
          id={`price-${product.id}`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </td>
      <td>
        <label className="visually-hidden" htmlFor={`stock-${product.id}`}>
          Stock of {product.name}
        </label>
        <input
          id={`stock-${product.id}`}
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />
      </td>
      <td>
        <button type="button" onClick={save}>
          Save <span className="visually-hidden">{product.name}</span>
        </button>
        {status && <span className="row-status">{status}</span>}
      </td>
    </tr>
  );
}

export function AdminPage() {
  const { user, loading } = useSession();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.is_admin) return;
    api
      .adminListProducts()
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, [user]);

  if (loading) return <p>Loading…</p>;
  if (!user?.is_admin) return <p role="alert">Admins only. Sign in as admin@voltshop.test.</p>;

  const lowStock = products?.filter((p) => p.stock <= 5).length ?? 0;
  return (
    <section>
      <h1>Store admin</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {products && (
        <>
          <p>
            {products.length} products · {lowStock} at 5 or fewer in stock · catalogue value{" "}
            {formatPrice(products.reduce((sum, p) => sum + p.price_paise * p.stock, 0))}
          </p>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Name</th>
                <th scope="col">Category</th>
                <th scope="col">Price (₹)</th>
                <th scope="col">Stock</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onSaved={(saved) =>
                    setProducts((all) => all?.map((p) => (p.id === saved.id ? saved : p)) ?? null)
                  }
                />
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

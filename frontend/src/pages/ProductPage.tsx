import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { Product } from "../api/types";
import { useSession } from "../auth/AuthContext";
import { categoryIcon } from "../components/ProductCard";
import { formatPrice } from "../lib/money";

export function ProductPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user, refreshCart } = useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProduct(Number(productId))
      .then(setProduct)
      .catch((err: Error) => setError(err.message));
  }, [productId]);

  async function addToCart() {
    if (!product) return;
    if (!user) {
      navigate("/login", { state: { from: `/products/${product.id}` } });
      return;
    }
    setError(null);
    try {
      await api.addToCart(product.id, quantity);
      await refreshCart();
      setMessage(`Added ${quantity} × ${product.name} to your cart.`);
    } catch (err) {
      setMessage(null);
      setError((err as Error).message);
    }
  }

  if (error && !product)
    return (
      <p role="alert" className="error">
        {error}
      </p>
    );
  if (!product) return <p>Loading…</p>;

  const inStock = product.stock > 0;
  return (
    <section className="product-detail">
      <p>
        <Link to="/">← Back to the shop</Link>
      </p>
      <div className="product-detail-art" aria-hidden="true">
        {categoryIcon(product.category)}
      </div>
      <div>
        <p className="product-category">{product.category}</p>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p className="product-price">{formatPrice(product.price_paise)}</p>
        <p>{inStock ? "In stock" : "Out of stock"}</p>
        <div className="add-row">
          <label htmlFor="quantity">Quantity</label>
          <input
            id="quantity"
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
          <button type="button" onClick={addToCart} disabled={!inStock}>
            Add to cart
          </button>
        </div>
        {message && (
          <p role="status" className="success">
            {message} <Link to="/cart">View cart</Link>
          </p>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

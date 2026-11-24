import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Cart } from "../api/types";
import { useSession } from "../auth/AuthContext";
import { formatPrice } from "../lib/money";

export function CartPage() {
  const { user, loading, refreshCart } = useSession();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!user) return;
    api
      .getCart(appliedCode)
      .then(setCart)
      .catch((err: Error) => setError(err.message));
  }, [user, appliedCode]);

  if (loading) return <p>Loading…</p>;
  if (!user) {
    return (
      <section>
        <h1>Your cart</h1>
        <p>
          <Link to="/login" state={{ from: "/cart" }}>
            Sign in
          </Link>{" "}
          to see your cart.
        </p>
      </section>
    );
  }

  async function run(action: () => Promise<Cart>) {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    }
    // Reload either way, so a rejected change snaps back to the saved quantity (FR-07).
    try {
      setCart(await api.getCart(appliedCode));
      setVersion((current) => current + 1);
      await refreshCart();
    } catch {
      // The error from the action is already on screen.
    }
  }

  async function applyCode(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      setCart(await api.getCart(code));
      setAppliedCode(code);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function placeOrder() {
    setPlacing(true);
    setError(null);
    try {
      const order = await api.checkout(appliedCode);
      await refreshCart();
      navigate("/order-confirmation", { state: { order } });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section>
      <h1>Your cart</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!cart && <p>Loading your cart…</p>}
      {cart && cart.items.length === 0 && (
        <p>
          Your cart is empty. <Link to="/">Keep shopping</Link>
        </p>
      )}
      {cart && cart.items.length > 0 && (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Price</th>
                <th scope="col">Quantity</th>
                <th scope="col">Total</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((line) => (
                <tr key={line.product_id}>
                  <td>{line.name}</td>
                  <td>{formatPrice(line.unit_price_paise)}</td>
                  <td>
                    <label className="visually-hidden" htmlFor={`qty-${line.product_id}`}>
                      Quantity of {line.name}
                    </label>
                    <input
                      key={`${line.product_id}-${version}`}
                      id={`qty-${line.product_id}`}
                      type="number"
                      min={1}
                      defaultValue={line.quantity}
                      onBlur={(event) => {
                        const quantity = Number(event.target.value);
                        if (quantity !== line.quantity) {
                          void run(() => api.updateCartItem(line.product_id, quantity));
                        }
                      }}
                    />
                  </td>
                  <td>{formatPrice(line.line_total_paise)}</td>
                  <td>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => void run(() => api.removeCartItem(line.product_id))}
                    >
                      Remove <span className="visually-hidden">{line.name}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <form className="discount-form" onSubmit={applyCode}>
            <label htmlFor="discount-code">Discount code</label>
            <input
              id="discount-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="e.g. WELCOME10"
            />
            <button type="submit">Apply</button>
          </form>

          <dl className="totals">
            <dt>Subtotal</dt>
            <dd>{formatPrice(cart.subtotal_paise)}</dd>
            {cart.discount_paise > 0 && (
              <>
                <dt>Discount ({cart.discount_code})</dt>
                <dd>−{formatPrice(cart.discount_paise)}</dd>
              </>
            )}
            <dt className="total">Total</dt>
            <dd className="total">{formatPrice(cart.total_paise)}</dd>
          </dl>

          <button type="button" className="primary" onClick={placeOrder} disabled={placing}>
            {placing ? "Placing order…" : "Place order (mock payment)"}
          </button>
          <p className="hint">Payment is simulated. No card details are asked for or stored.</p>
        </>
      )}
    </section>
  );
}

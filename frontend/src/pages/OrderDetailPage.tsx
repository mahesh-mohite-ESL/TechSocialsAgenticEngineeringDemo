import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { Order } from "../api/types";
import { useSession } from "../auth/AuthContext";
import { formatPrice } from "../lib/money";
import { formatOrderDate } from "./OrdersPage";

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { user, loading } = useSession();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api
      .getOrder(Number(orderId))
      .then(setOrder)
      .catch((err: Error) => setError(err.message));
  }, [user, orderId]);

  if (loading) return <p>Loading…</p>;
  if (!user) {
    return (
      <p>
        <Link to="/login" state={{ from: `/orders/${orderId}` }}>
          Sign in
        </Link>{" "}
        to see this order.
      </p>
    );
  }
  if (error) {
    return (
      <section>
        <h1>Order #{orderId}</h1>
        <p role="alert" className="error">
          {error}
        </p>
        <p>
          <Link to="/orders">Back to my orders</Link>
        </p>
      </section>
    );
  }
  if (!order) return <p>Loading the order…</p>;

  return (
    <section>
      <p>
        <Link to="/orders">← Back to my orders</Link>
      </p>
      <h1>Order #{order.id}</h1>
      <p>
        Placed {formatOrderDate(order.created_at)} · Status: {order.status}
      </p>
      <table className="cart-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.product_id}>
              <td>{item.product_name}</td>
              <td>{formatPrice(item.unit_price_paise)}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.line_total_paise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="totals">
        <dt>Subtotal</dt>
        <dd>{formatPrice(order.subtotal_paise)}</dd>
        <dt>Discount{order.discount_code ? ` (${order.discount_code})` : ""}</dt>
        <dd>−{formatPrice(order.discount_paise)}</dd>
        <dt className="total">Total</dt>
        <dd className="total">{formatPrice(order.total_paise)}</dd>
      </dl>
    </section>
  );
}

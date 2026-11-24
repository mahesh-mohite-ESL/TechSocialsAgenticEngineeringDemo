import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { Order } from "../api/types";
import { useSession } from "../auth/AuthContext";
import { formatPrice } from "../lib/money";

export function formatOrderDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OrdersPage() {
  const { user, loading } = useSession();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api
      .listOrders()
      .then(setOrders)
      .catch((err: Error) => setError(err.message));
  }, [user]);

  if (loading) return <p>Loading…</p>;
  if (!user) {
    return (
      <section>
        <h1>My orders</h1>
        <p>
          <Link to="/login" state={{ from: "/orders" }}>
            Sign in
          </Link>{" "}
          to see your orders.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>My orders</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!orders && !error && <p>Loading your orders…</p>}
      {orders && orders.length === 0 && <p>You haven't placed any orders yet.</p>}
      {orders && orders.length > 0 && (
        <table className="cart-table">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Date</th>
              <th scope="col">Items</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>#{order.id}</Link>
                </td>
                <td>{formatOrderDate(order.created_at)}</td>
                <td>{order.items.reduce((count, item) => count + item.quantity, 0)}</td>
                <td>{formatPrice(order.total_paise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

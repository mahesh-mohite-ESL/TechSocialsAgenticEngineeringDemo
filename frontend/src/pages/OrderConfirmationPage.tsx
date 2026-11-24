import { Link, useLocation } from "react-router-dom";
import type { Order } from "../api/types";
import { formatPrice } from "../lib/money";

export function OrderConfirmationPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <section>
        <h1>Order confirmation</h1>
        <p>
          There's no recent order to show. <Link to="/">Back to the shop</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>Thank you! Order #{order.id} is confirmed</h1>
      <p role="status">Mock payment received. Status: {order.status}.</p>
      <ul>
        {order.items.map((item) => (
          <li key={item.product_id}>
            {item.quantity} × {item.product_name}: {formatPrice(item.line_total_paise)}
          </li>
        ))}
      </ul>
      <p className="product-price">Total paid: {formatPrice(order.total_paise)}</p>
      <p>
        <Link to={`/orders/${order.id}`}>View order #{order.id}</Link> ·{" "}
        <Link to="/">Continue shopping</Link>
      </p>
    </section>
  );
}

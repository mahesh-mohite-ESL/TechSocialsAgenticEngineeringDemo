import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Order } from "../api/types";
import { SessionProvider } from "../auth/AuthContext";
import { Header } from "../components/Header";
import { OrdersPage } from "./OrdersPage";

const pastOrder: Order = {
  id: 1,
  created_at: "2026-11-02T10:15:00Z",
  status: "paid",
  subtotal_paise: 489700,
  discount_code: null,
  discount_paise: 0,
  total_paise: 489700,
  items: [
    {
      product_id: 2,
      product_name: "Breeze True Wireless Earbuds",
      unit_price_paise: 349900,
      quantity: 1,
      line_total_paise: 349900,
    },
    {
      product_id: 9,
      product_name: "Link USB-C Cable 2 m",
      unit_price_paise: 69900,
      quantity: 2,
      line_total_paise: 139800,
    },
  ],
};

let orders: Order[] = [];

function json(body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
}

beforeEach(() => {
  localStorage.setItem("voltshop.token", "test-token");
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url === "/api/auth/me") {
        return json({
          id: 1,
          email: "alice@voltshop.test",
          name: "Alice Shopper",
          is_admin: false,
        });
      }
      if (url === "/api/orders") return json(orders);
      return json({
        items: [],
        subtotal_paise: 0,
        discount_code: null,
        discount_paise: 0,
        total_paise: 0,
      });
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

function renderWithSession() {
  render(
    <MemoryRouter>
      <SessionProvider>
        <Header />
        <OrdersPage />
      </SessionProvider>
    </MemoryRouter>,
  );
}

describe("OrdersPage (FR-09)", () => {
  it("lists each order with a link, item count and total", async () => {
    orders = [pastOrder];
    renderWithSession();
    const link = await screen.findByRole("link", { name: "#1" });
    expect(link.getAttribute("href")).toBe("/orders/1");
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.getByText("₹4,897.00")).toBeTruthy();
  });

  it("shows a message when there are no orders", async () => {
    orders = [];
    renderWithSession();
    expect(await screen.findByText("You haven't placed any orders yet.")).toBeTruthy();
  });

  it("adds a My orders link to the header when signed in", async () => {
    orders = [];
    renderWithSession();
    const link = await screen.findByRole("link", { name: "My orders" });
    expect(link.getAttribute("href")).toBe("/orders");
  });
});

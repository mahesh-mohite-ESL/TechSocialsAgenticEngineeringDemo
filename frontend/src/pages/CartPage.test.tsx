import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Cart } from "../api/types";
import { SessionProvider } from "../auth/AuthContext";
import { CartPage } from "./CartPage";

const savedCart: Cart = {
  items: [
    {
      product_id: 7,
      name: "Cadence Bluetooth Speaker",
      unit_price_paise: 429900,
      quantity: 2,
      line_total_paise: 859800,
      stock: 3,
    },
  ],
  subtotal_paise: 859800,
  discount_code: null,
  discount_paise: 0,
  total_paise: 859800,
};

function json(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

beforeEach(() => {
  localStorage.setItem("voltshop.token", "test-token");
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init?: RequestInit) => {
      if (url === "/api/auth/me") {
        return json({
          id: 1,
          email: "alice@voltshop.test",
          name: "Alice Shopper",
          is_admin: false,
        });
      }
      if (url === "/api/cart/items/7" && init?.method === "PATCH") {
        return json({ detail: "Only 3 left in stock" }, 400);
      }
      return json(savedCart);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("CartPage", () => {
  it("shows the API's message and the saved quantity when a change is rejected (FR-07)", async () => {
    render(
      <MemoryRouter>
        <SessionProvider>
          <CartPage />
        </SessionProvider>
      </MemoryRouter>,
    );

    const input = (await screen.findByLabelText(
      "Quantity of Cadence Bluetooth Speaker",
    )) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "9" } });
    fireEvent.blur(input);

    expect((await screen.findByRole("alert")).textContent).toBe("Only 3 left in stock");
    const reset = (await screen.findByLabelText(
      "Quantity of Cadence Bluetooth Speaker",
    )) as HTMLInputElement;
    expect(reset.value).toBe("2");
  });
});

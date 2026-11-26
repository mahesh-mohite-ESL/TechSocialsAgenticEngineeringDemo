import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { Product } from "../api/types";
import { ProductCard } from "./ProductCard";

const headphones: Product = {
  id: 1,
  name: "Aurora Wireless Headphones",
  description: "Over-ear Bluetooth headphones.",
  category: "Audio",
  price_paise: 799900,
  stock: 24,
};

function renderCard(product: Product) {
  render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>,
  );
}

describe("ProductCard", () => {
  it("shows the name as a link to the product page", () => {
    renderCard(headphones);
    const link = screen.getByRole("link", { name: "Aurora Wireless Headphones" });
    expect(link.getAttribute("href")).toBe("/products/1");
  });

  it("shows the price in rupees and the category", () => {
    renderCard(headphones);
    expect(screen.getByText("₹7,999.00")).toBeTruthy();
    expect(screen.getByText("Audio")).toBeTruthy();
  });
});

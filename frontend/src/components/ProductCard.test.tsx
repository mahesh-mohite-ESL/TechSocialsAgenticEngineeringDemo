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

describe("ProductCard low-stock label (FR-12)", () => {
  it.each([1, 3, 5])("shows 'Only N left' when %i are in stock", (stock) => {
    renderCard({ ...headphones, stock });
    expect(screen.getByText(`Only ${stock} left`)).toBeTruthy();
  });

  it("shows 'Out of stock' when none are left", () => {
    renderCard({ ...headphones, stock: 0 });
    expect(screen.getByText("Out of stock")).toBeTruthy();
  });

  it.each([6, 24])("shows no label when %i are in stock", (stock) => {
    renderCard({ ...headphones, stock });
    expect(screen.queryByText(/left|Out of stock/)).toBeNull();
  });
});

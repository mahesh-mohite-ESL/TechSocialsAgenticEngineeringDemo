import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "../api/types";
import { CatalogPage } from "./CatalogPage";

const headphones: Product = {
  id: 1,
  name: "Aurora Wireless Headphones",
  description: "Over-ear Bluetooth headphones.",
  category: "Audio",
  price_paise: 799900,
  stock: 24,
};
const cable: Product = {
  id: 2,
  name: "Link USB-C Cable 2 m",
  description: "Braided cable.",
  category: "Accessories",
  price_paise: 69900,
  stock: 200,
};

let fetchMock: ReturnType<typeof vi.fn>;

function respond(body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
}

beforeEach(() => {
  fetchMock = vi.fn((url: string) => {
    if (url === "/api/categories") return respond(["Accessories", "Audio"]);
    if (url.includes("q=nothing")) return respond([]);
    if (url.includes("category=Audio")) return respond([headphones]);
    return respond([headphones, cable]);
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderPage() {
  render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  );
}

function requestedUrls(): string[] {
  return fetchMock.mock.calls.map(([url]) => url as string);
}

describe("CatalogPage", () => {
  it("has labelled search, category and sort controls (FR-01 to FR-03)", async () => {
    renderPage();
    expect(screen.getByLabelText("Search products")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();
    expect(screen.getByLabelText("Category")).toBeTruthy();
    expect(screen.getByLabelText("Sort by")).toBeTruthy();
    expect(await screen.findByRole("option", { name: "Audio" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "All categories" })).toBeTruthy();
  });

  it("searches when the form is submitted and shows the count (FR-01)", async () => {
    renderPage();
    await screen.findByText("2 products");
    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "wireless" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(requestedUrls()).toContain("/api/products?q=wireless"));
  });

  it("filters by category straight away (FR-02)", async () => {
    renderPage();
    await screen.findByRole("option", { name: "Audio" });
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Audio" } });
    expect(await screen.findByText("1 product")).toBeTruthy();
    expect(requestedUrls()).toContain("/api/products?category=Audio");
  });

  it("sends the chosen sort order (FR-03)", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "price_desc" } });
    await waitFor(() => expect(requestedUrls()).toContain("/api/products?sort=price_desc"));
  });

  it("shows a message and clears all filters when nothing matches (FR-04)", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "price_asc" } });
    fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "nothing" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByText("No products match your search.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(await screen.findByText("2 products")).toBeTruthy();
    expect((screen.getByLabelText("Search products") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Category") as HTMLSelectElement).value).toBe("");
    expect((screen.getByLabelText("Sort by") as HTMLSelectElement).value).toBe("name");
  });
});

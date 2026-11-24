# VoltShop Demo: Product Requirements Document

**Aivar** · Claude Code hands-on workshop for eClerx · Friday 27 November 2026, 10:30–12:30

> **Fictional product, workshop use only.** VoltShop Demo is a made-up electronics store. Every product,
> person and order in it is invented, and payments are simulated. Use this document only for the
> workshop exercises.

| | |
| --- | --- |
| Version | 1.0 |
| Owner | Harish Kanagaraj, Aivar |
| Repo | `voltshop-demo` (cloned from `voltshop-demo.bundle`) |
| Copy in the repo | `docs/PRD.md` (Claude Code can read it with `@docs/PRD.md`) |

## 1. Purpose

VoltShop Demo is an online electronics store. Shoppers browse the catalogue, add products to a cart, apply a
discount code and place an order with a mock payment. A store admin keeps prices and stock up to date.

The store works, but it is missing features shoppers have asked for, it has bugs in the cart, and a new
change is waiting for review. In this workshop you close those gaps with Claude Code. You will:

- set the repo up so Claude Code knows how to run, test and change it
- build features from the requirements in this document, using plan mode
- find and fix bugs by writing tests from acceptance criteria first
- review a change for bugs and security problems before it ships
- see how skills, hooks, subagents and MCP extend Claude Code

Each requirement has an ID (for example FR-01), testable acceptance criteria and the exercise it belongs to.
Section 8 lists each exercise step by step, with the prompts to use.

## 2. Prerequisites

Have these ready **before** the session:

- [ ] Claude Code installed and signed in with your Claude for Teams or Enterprise seat. `claude --version`
      prints a version, and `/status` inside Claude Code shows your account.
- [ ] Git installed. On Windows, Git for Windows (it includes Git Bash, which Claude Code can use).
- [ ] Node.js 22.12 or newer (`node --version`).
- [ ] Python 3.11 or newer (`python3 --version`, or `py -3 --version` on Windows).
- [ ] VS Code (optional, for reading code next to the terminal).
- [ ] The code cloned from the bundle you were sent, and the app running:

```bash
git clone voltshop-demo.bundle voltshop-demo
cd voltshop-demo
git switch ex1-start
npm run setup
npm run check
npm run dev
```

`npm run check` ends with `✓ Ready`, and <http://localhost:5173> shows the VoltShop Demo storefront with
60 products. Stop the app with `Ctrl+C` until the session starts.

Finally, run `claude` once in the `voltshop-demo` folder. When Claude Code asks whether you trust the
folder, choose Yes; until you do, it ignores the project's shared settings. Then type `/exit`.

## 3. Product overview

### 3.1 Users and personas

| Persona | Who they are | What they need |
| --- | --- | --- |
| **Alice, shopper** | Buys gadgets online a few times a year, mostly on a laptop. | Find the right product fast, trust the cart total, see what she ordered. |
| **Asha, store admin** | Runs VoltShop's catalogue. | Keep prices and stock correct so shoppers don't order what isn't there. |

The demo accounts match these personas: `alice@voltshop.test` and `bob@voltshop.test` (shoppers) and
`admin@voltshop.test` (admin). The password for all three is `demo1234`.

### 3.2 Main user journeys

1. **Find a product.** Alice searches for "wireless", narrows the results to Audio and sorts by price.
   *(FR-01 to FR-05)*
2. **Buy it.** Alice opens a product, adds two to her cart, applies the code WELCOME10, checks the total and
   places the order with a mock payment. *(FR-06 to FR-08)*
3. **Check past orders.** Alice opens "My orders" to see what she bought and what she paid.
   *(FR-09 to FR-11)*
4. **Spot low stock.** Alice sees "Only 3 left" on a product card and decides to buy now. Asha updates stock
   in the admin page. *(FR-12)*

## 4. Scope

### 4.1 Already built vs. built in the workshop

| Area | Already built | Built or fixed in the workshop |
| --- | --- | --- |
| Catalogue | Product grid (all products, A–Z), product page, categories API | Search, category filter, sort, no-results state (Ex2) · low-stock label (Ex5) |
| Cart | Add, change quantity, remove, discount code, totals | Quantity and total rules, stock limits, discount rules, tests (Ex3) |
| Checkout and orders | Mock-payment checkout, order confirmation | Order history and order detail, review and fix before shipping (Ex4) |
| Accounts | Sign in and out with the demo accounts | No changes |
| Admin | Edit prices and stock, add products | No changes |

### 4.2 Out of scope

Real payments or card details, shipping and delivery, emails, sign-up and password reset, product images,
taxes and multiple currencies (all prices are in rupees and include tax), deployment and mobile apps.

## 5. Functional requirements

Each acceptance criterion (AC) must be covered by at least one automated test (see NFR-05).
Money is shown in rupees and handled in the API as whole paise (₹1 = 100 paise).

### 5.1 Catalogue and search

#### FR-01 Keyword search · Ex2

*As a shopper, I want to search the catalogue by keyword so that I can find a product quickly.*

1. `GET /api/products?q=<text>` returns only products whose name or description contains the text,
   ignoring upper and lower case. Example: `q=wireless` and `q=WIRELESS` each return exactly 6 products.
2. Spaces before and after the text are ignored. An empty or missing `q` returns all 60 products.
3. The catalogue page has a search box labelled "Search products" and a "Search" button. Pressing Enter or
   the button shows the matching products.
4. The page shows how many products match, for example "6 products".

#### FR-02 Category filter · Ex2

*As a shopper, I want to see one category at a time so that I can browse what I came for.*

1. `GET /api/products?category=Audio` returns only the 8 Audio products. A category that doesn't exist
   returns an empty list with status 200.
2. Category and keyword combine: `q=wireless&category=Audio` returns exactly 3 products.
3. The catalogue page has a dropdown labelled "Category", with "All categories" first and then the
   categories from `GET /api/categories`. Choosing one updates the results straight away.

#### FR-03 Sort · Ex2

*As a shopper, I want to sort products by name or price so that I can compare them.*

1. `sort` accepts `name` (A–Z, the default), `price_asc` and `price_desc`. Products with the same price are
   ordered by name.
2. With `sort=price_asc` the first product is "Shield Tempered Glass Protector" (₹499.00). With
   `sort=price_desc` the first product is "Forge 17 Gaming Laptop".
3. Any other `sort` value returns status 422.
4. The catalogue page has a dropdown labelled "Sort by" with the options "Name (A–Z)",
   "Price (low to high)" and "Price (high to low)". Sorting works together with search and category.

#### FR-04 No results · Ex2

*As a shopper, I want a clear message when nothing matches so that I know to change my search.*

1. When no products match, the page shows "No products match your search." instead of the grid.
2. A "Clear filters" button resets the search box, category and sort, and shows all 60 products again.

#### FR-05 Shareable filters · Ex2 stretch

*As a shopper, I want the address bar to keep my search so that I can share it or come back to it.*

1. The search text, category and sort are kept in the page URL, for example
   `/?q=wireless&category=Audio&sort=price_asc`. Values left at their defaults are left out of the URL.
2. Opening that URL shows the same results with the controls filled in.
3. The browser's Back button returns to the previous filters.

### 5.2 Cart

#### FR-06 Cart quantities and totals · Ex3

*As a shopper, I want my cart to add up correctly so that I trust what I'll pay.*

1. Adding a product that is already in the cart increases its quantity by the amount added. Example:
   with 1 × Aurora Wireless Headphones in the cart, adding 2 more gives 3.
2. Each line total equals unit price × quantity.
3. The subtotal equals the sum of the line totals.
4. The total equals the subtotal minus any discount.
5. Prices always come from the catalogue on the server, never from the browser.

#### FR-07 Quantity limits · Ex3

*As a store admin, I want the cart to respect stock so that shoppers can't order what we don't have.*

1. A cart quantity must be at least 1 and at most the product's current stock, both when adding and when
   changing a quantity.
2. Asking for more than the stock returns status 400 with the message "Only N left in stock", where N is
   the stock, and leaves the cart unchanged. Example: Cadence Bluetooth Speaker has 3 in stock, so adding 4
   is rejected with "Only 3 left in stock".
3. When adding a product that is already in the cart, the combined quantity is checked. Example: with 2 ×
   Cadence Bluetooth Speaker in the cart, adding 2 more is rejected and the cart still shows 2.
4. A quantity below 1 returns status 400 with "Quantity must be at least 1" and leaves the cart unchanged.
5. A product with no stock can't be added: status 400 with "This product is out of stock"
   (for example Pulse Sports Neckband).
6. The cart page shows the message from the API when a change is rejected.

#### FR-08 Discount code WELCOME10 · Ex3

*As a new shopper, I want my welcome code to take 10% off my order so that I get the deal I was promised.*

1. The code WELCOME10 takes 10% off the **subtotal**, rounded to the nearest paisa. The code works in any
   letter case and ignores spaces before and after it.
2. Example: 1 × Aurora Wireless Headphones (₹7,999.00) and 2 × Link USB-C Cable 2 m (₹699.00 each) give a
   subtotal of ₹9,397.00, a discount of ₹939.70 and a total of ₹8,457.30.
3. An unknown code returns status 400 with "That discount code isn't valid", and no discount applies.
4. Without a code, the discount is ₹0.00.
5. Placing an order with the code records the same subtotal, discount and total on the order.

### 5.3 Checkout and orders

#### FR-09 Order history · Ex4

*As a shopper, I want to see my past orders so that I can check what I bought.*

1. `GET /api/orders` returns the signed-in shopper's own orders, newest first, each with its number, date,
   status, total and items. Example: Alice sees one past order and Bob sees one, and neither sees the
   other's.
2. Without signing in, it returns status 401.
3. When signed in, the header shows a "My orders" link to `/orders`. The page lists each order's number,
   date, number of items and total, with a link to its detail page.
4. With no orders, the page shows "You haven't placed any orders yet."

#### FR-10 Order detail · Ex4

*As a shopper, I want to open one order so that I can see exactly what I paid for.*

1. `GET /api/orders/{id}` returns the order with its items, subtotal, discount, total and status when the
   order belongs to the signed-in shopper.
2. If the order doesn't exist **or belongs to another shopper**, it returns status 404 with "Order not
   found", so shoppers can't tell whether someone else's order exists.
3. The page `/orders/{id}` shows the items with quantities and line totals, plus the subtotal, discount,
   total and status.
4. After checkout, the order confirmation page links to the new order's detail page.

#### FR-11 Stock at checkout · Ex4 stretch

*As a store admin, I want stock to go down when orders are placed so that the catalogue stays accurate.*

1. Placing an order reduces each product's stock by the quantity ordered.
2. If any line asks for more than the current stock, checkout returns status 400 with
   "Only N left of <product name>". No order is created and no stock changes.

### 5.4 Catalogue extras

#### FR-12 Low-stock label · Ex5

*As a shopper, I want to know when a product is nearly gone so that I can decide to buy now.*

1. A product card shows "Only N left" when the stock is between 1 and 5.
2. A product card shows "Out of stock" when the stock is 0.
3. Cards with more than 5 in stock show no label.
4. The label is text, not only a colour, so it works with screen readers and for colour-blind shoppers.

## 6. Non-functional requirements

| ID | Area | Requirement |
| --- | --- | --- |
| NFR-01 | Performance | Catalogue requests, with any mix of search, category and sort, respond in under 300 ms on a laptop with the demo data. Storefront pages show content within 1 second locally. |
| NFR-02 | Security basics | Cart, checkout and order endpoints require sign-in. Shoppers can only see and change their own cart and orders. Admin endpoints require an admin. Prices and totals are calculated on the server. Passwords stay hashed. No secrets, keys or real personal data are committed; `backend/.env` stays out of Git. |
| NFR-03 | Accessibility | Every form control has a visible label. Everything works with the keyboard alone. Status and error messages are announced (`role="status"` or `role="alert"`). Information is never shown by colour alone. Aim for WCAG 2.2 AA. |
| NFR-04 | Code quality | Follow the existing structure: thin routers, business rules in `backend/app/services`, pages in `frontend/src/pages`. Type hints in Python and strict TypeScript. Money stays in whole paise. `npm run lint` passes. |
| NFR-05 | Testing | Every acceptance criterion is covered by at least one automated test: pytest for the API, Vitest for the storefront. `npm test` passes before every commit. Existing tests are never weakened or deleted to make a change pass. |

## 7. Technical context

### 7.1 Stack

| Part | Technology |
| --- | --- |
| Storefront | React 19, TypeScript, React Router, Vite (port 5173, forwards `/api` to the API) |
| API | Python 3.11+, FastAPI, SQLModel, PyJWT (port 8000) |
| Database | SQLite file at `backend/data/voltshop.db`, created by `npm run setup` |
| Tests | pytest (`backend/tests`), Vitest and Testing Library (`frontend/src/**/*.test.tsx`) |
| Tooling | Ruff (Python lint and format), Prettier, plain Node scripts behind `npm run` |

### 7.2 Project structure

```text
backend/app/main.py          app setup; registers the routers
backend/app/routers/         HTTP endpoints, one file per area (keep them thin)
backend/app/services/        business rules: cart.py, orders.py
backend/app/models.py        tables: User, Product, CartItem, Order, OrderItem
backend/app/schemas.py       request and response bodies
backend/app/security.py      password hashing, tokens, current user, admin check
backend/tests/conftest.py    fixtures: client, session, alice_headers, bob_headers, admin_headers, product_by_name
frontend/src/App.tsx         routes
frontend/src/pages/          one component per page
frontend/src/components/     shared components such as ProductCard and Header
frontend/src/api/client.ts   every API call goes through here
```

### 7.3 Data model

| Table | Fields |
| --- | --- |
| User | id, email, name, password_hash, is_admin |
| Product | id, name, description, category, price_paise, stock |
| CartItem | id, user_id, product_id, quantity |
| Order | id, user_id, created_at, status, subtotal_paise, discount_code, discount_paise, total_paise |
| OrderItem | id, order_id, product_id, product_name, unit_price_paise, quantity, line_total_paise |

The demo data has 60 products in 8 categories (14 of them with 5 or fewer in stock), 3 users and one past
order each for Alice and Bob.

### 7.4 API

All endpoints start with `/api`. Signed-in requests send `Authorization: Bearer <token>`. Errors return
`{"detail": "<message>"}`.

| Method and path | Auth | Purpose | Status |
| --- | --- | --- | --- |
| `POST /auth/login` | – | Sign in, returns a token and the user | Built |
| `GET /auth/me` | Shopper | The signed-in user | Built |
| `GET /products` | – | List products. Adds `q`, `category`, `sort` | Built; parameters in FR-01 to FR-03 |
| `GET /products/{id}` | – | One product | Built |
| `GET /categories` | – | Category names, A–Z | Built |
| `GET /cart?code=` | Shopper | Cart with totals; optional discount preview | Built; rules in FR-06, FR-08 |
| `POST /cart/items` | Shopper | Add `{product_id, quantity}` | Built; rules in FR-06, FR-07 |
| `PATCH /cart/items/{product_id}` | Shopper | Set `{quantity}` | Built; rules in FR-07 |
| `DELETE /cart/items/{product_id}` | Shopper | Remove a line | Built |
| `POST /checkout` | Shopper | Place the order `{discount_code}`; mock payment | Built; FR-11 stretch |
| `GET /orders` | Shopper | My orders | FR-09 |
| `GET /orders/{id}` | Shopper | One of my orders | FR-10 |
| `GET /admin/products` | Admin | All products | Built |
| `POST /admin/products` | Admin | Add a product | Built |
| `PATCH /admin/products/{id}` | Admin | Change price, stock or details | Built |

Interactive API docs are at <http://127.0.0.1:8000/docs> while the app runs.

### 7.5 Conventions and constraints

- Run everything through the npm scripts: `npm run dev`, `npm test`, `npm run lint`.
- Don't add new dependencies without a clear need. Everything in this PRD can be built with what's installed.
- Don't edit the seed data or the database file to make a test pass. Tests use their own in-memory
  database, loaded with the same demo data (see `backend/tests/conftest.py`).
- Keep each exercise's work on its branch and commit locally. You don't need to push anywhere.

## 8. Exercise briefs

**How to use these briefs.** Follow along as the facilitator demos each step. Type the prompts as written,
or change them as you like: Claude's output is different every time, so your result may not match the
screen exactly. What matters is that the "Done when" checks pass. If you fall behind, switch to the
exercise's `-done` branch and carry on from the next exercise.

Before each exercise, commit your work, switch branch and start a fresh Claude Code session:

```bash
git add -A && git commit -m "My work"   # only if you changed something
git switch ex2-start                     # the exercise's start branch
claude                                   # or /clear in a running session
```

### Ex1 Set up the repo for Claude · 10:50–11:05

| | |
| --- | --- |
| Start branch | `ex1-start` |
| Requirements | NFR-04, NFR-05 (conventions and test commands written down for Claude) |
| Finished version | `ex1-done` |

1. Start Claude Code in the repo with `claude` (choose Yes if it asks whether you trust the folder) and
   ask for a tour:

   ```text
   Give me a short tour of this repo: what the app does, how it's organised, and how to run it and its tests.
   ```

2. Generate a starter memory file:

   ```text
   /init
   ```

3. Add the project rules Claude must always follow:

   ```text
   Update CLAUDE.md so it says: money is always stored as whole paise; business rules belong in
   backend/app/services and routers stay thin; every requirement in docs/PRD.md needs tests for its
   acceptance criteria; npm test and npm run lint must pass before any commit. Keep CLAUDE.md short.
   ```

4. Open it with `/memory`, read it and fix anything that's wrong.
5. Commit:

   ```text
   Commit CLAUDE.md with a clear message.
   ```

**Done when:** `CLAUDE.md` is at the repo root, lists how to run, test and lint the app, includes the
rules from step 3, and is committed.

**Stretch:** run `/permissions` and allow `npm test` and `npm run lint`, so Claude stops asking before it
runs them. Commit `.claude/settings.json`.

### Ex2 Build product search from the PRD · 11:05–11:30

| | |
| --- | --- |
| Start branch | `ex2-start` |
| Requirements | FR-01, FR-02, FR-03, FR-04 (stretch: FR-05) |
| Finished version | `ex2-done` |

1. Switch to plan mode: press `Shift+Tab` until the status bar shows plan mode, or type `/plan`.
2. Ask for a plan:

   ```text
   Read FR-01 to FR-04 in @docs/PRD.md. Plan how to add keyword search, the category filter, sorting and
   the no-results state to the API and the catalogue page. List the tests you'll write for each
   acceptance criterion.
   ```

3. Read the plan. Ask for at least one change before you approve it, for example:

   ```text
   Put the filtering and sorting in a service function in backend/app/services, not in the router.
   ```

4. Approve the plan and let Claude build it. Then:

   ```text
   Run npm test and fix anything that fails.
   ```

5. Try it at <http://localhost:5173>: search for "wireless", pick Audio, sort by price, then search for
   something that doesn't exist.
6. Practise undoing. Ask for a change nobody wants, for example
   `Add a "Featured" badge to the first product card.`, then type `/rewind` (or press `Esc` twice),
   pick that prompt and choose to restore the code.
7. Type `/context` to see how full the context window is.
8. Commit:

   ```text
   Commit this work with a message that mentions FR-01 to FR-04.
   ```

**Done when:** every acceptance criterion of FR-01 to FR-04 works in the browser, new tests cover them,
`npm test` passes, and the work is committed.

**Stretch:** implement FR-05 the same way, starting in plan mode.

### Ex3 Fix the cart and add tests · 11:30–11:50

| | |
| --- | --- |
| Start branch | `ex3-start` |
| Requirements | FR-06, FR-07, FR-08 |
| Finished version | `ex3-done` |

Shoppers have reported that cart totals are sometimes wrong. The cart code has no tests yet.

1. Ask Claude to work test-first:

   ```text
   Shoppers say cart totals are sometimes wrong. Check the cart against FR-06, FR-07 and FR-08 in
   @docs/PRD.md. For each acceptance criterion, first write a pytest test in backend/tests/test_cart.py,
   run it, and only then change the code until it passes. Don't change a test just to make it pass.
   ```

2. Watch the tests fail, then pass. Then ask:

   ```text
   Which acceptance criteria were failing before your changes, and what did you change to fix each one?
   ```

3. Check the cart page in the browser: sign in as Alice, add Cadence Bluetooth Speaker twice, try a
   quantity above the stock, and apply WELCOME10.
4. Commit:

   ```text
   Run npm test, then commit with a message that lists the bugs you fixed.
   ```

**Done when:** `backend/tests/test_cart.py` covers every acceptance criterion of FR-06 to FR-08, all tests
pass, and the work is committed.

**Stretch:** add a Vitest test showing that the cart page displays the API's message when a quantity is
rejected (FR-07 AC 6).

### Ex4 Review and ship the order history change · 11:50–12:05

| | |
| --- | --- |
| Start branch | `ex4-start` |
| Requirements | FR-09, FR-10 (stretch: FR-11) |
| Finished version | `ex4-done` |

A teammate has built order history (FR-09 and FR-10) on this branch. Before it ships, review it.

1. Understand the change:

   ```text
   Summarise what this branch changes compared with origin/main, and which PRD requirements it covers.
   ```

2. Review it for bugs. Name the range, because the teammate's commits are already on the branch:

   ```text
   /code-review origin/main...HEAD
   ```

3. Review it for security problems:

   ```text
   /security-review
   ```

4. Fix what the reviews found, with tests:

   ```text
   Fix the problems the security review found. Then add tests in backend/tests/test_orders.py for every
   acceptance criterion of FR-09 and FR-10, including one that proves a shopper can't open another
   shopper's order. Run npm test.
   ```

5. Commit:

   ```text
   Commit the fix and the tests with a clear message.
   ```

The facilitator then pushes the branch and has Claude open a pull request (`create a pr`). You don't need
to push.

**Done when:** the security finding is fixed, `backend/tests/test_orders.py` covers FR-09 and FR-10, all
tests pass, and the work is committed.

**Stretch:** implement FR-11 in plan mode, test first.

### Ex5 Extend Claude Code · 12:05–12:22 (demo, follow along if you like)

| | |
| --- | --- |
| Start branch | `ex5-start` |
| Requirements | FR-12 |
| Finished version | `ex5-done` (has every file below, ready to copy) |

1. **Skill: turn a repeated prompt into a command.**

   ```text
   Create a project skill at .claude/skills/implement-req/SKILL.md. It takes a requirement ID such as
   FR-12 as its argument, reads that requirement in docs/PRD.md, makes a short plan, implements it
   following CLAUDE.md, writes a test for every acceptance criterion and runs npm test. Only I should be
   able to start it.
   ```

   Then run it:

   ```text
   /implement-req FR-12
   ```

2. **Hooks: rules that always run.** Copy the finished hooks in, then list them:

   ```bash
   git checkout ex5-done -- .claude/settings.json .claude/hooks
   ```

   Restart Claude Code, type `/hooks`, then try `Add a comment to backend/.env`. The hook blocks it.

3. **Subagent: a specialist with its own context.**

   ```text
   Create a subagent at .claude/agents/test-reviewer.md that checks tests against the acceptance criteria
   in docs/PRD.md and reports any criterion without a test. It should only read files, never edit them.
   ```

   Then:

   ```text
   Use the test-reviewer subagent to check the tests for FR-12.
   ```

4. **MCP: connect Claude to a browser.** In a terminal (not inside Claude Code), with `npm run dev` running:

   ```bash
   claude mcp add playwright -- npx @playwright/mcp@latest
   ```

   Start `claude` again, check `/mcp`, then:

   ```text
   Use playwright to open http://localhost:5173 and check that the Cadence Bluetooth Speaker card says
   "Only 3 left".
   ```

**Done when:** `/implement-req FR-12` has added the low-stock label with tests, `/hooks` lists the hooks,
the subagent reports on FR-12's tests, and Playwright confirms the label in the browser.

## 9. Glossary and links

| Term | Meaning |
| --- | --- |
| Acceptance criterion (AC) | A testable statement that must be true for a requirement to be done. |
| Agentic loop | How Claude Code works: read, plan, act (edit files, run commands), check the result, repeat. |
| CLAUDE.md | A memory file Claude Code reads at the start of every session in the repo. |
| Plan mode | A permission mode where Claude reads and plans but makes no edits until you approve. |
| Checkpoint | Claude Code's automatic snapshot of its file edits before each prompt; `/rewind` restores one. |
| Context window | Everything Claude can see in the current session; `/context` shows how full it is. |
| Compaction | Summarising the conversation to free context, with `/compact`. |
| Skill | A reusable set of instructions Claude can load, or you can run as `/name`. |
| Hook | A command Claude Code runs automatically at a set point, such as before or after an edit. |
| Subagent | A helper with its own context window and tools that Claude delegates a task to. |
| MCP | Model Context Protocol: the standard way to connect Claude Code to outside tools such as a browser. |
| Paise | Hundredths of a rupee. VoltShop stores all money as whole paise. |

**Official Claude Code documentation** (code.claude.com/docs):

- Overview: <https://code.claude.com/docs/en/overview>
- Common workflows: <https://code.claude.com/docs/en/common-workflows>
- Best practices: <https://code.claude.com/docs/en/best-practices>
- Memory and CLAUDE.md: <https://code.claude.com/docs/en/memory>
- Permission modes and plan mode: <https://code.claude.com/docs/en/permission-modes>
- Checkpointing: <https://code.claude.com/docs/en/checkpointing>
- Review locally with /code-review: <https://code.claude.com/docs/en/code-review-local>
- Commands reference: <https://code.claude.com/docs/en/commands>
- Skills: <https://code.claude.com/docs/en/skills>
- Hooks: <https://code.claude.com/docs/en/hooks-guide>
- Subagents: <https://code.claude.com/docs/en/sub-agents>
- MCP: <https://code.claude.com/docs/en/mcp>

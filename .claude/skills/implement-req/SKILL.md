---
name: implement-req
description: Implement one requirement from docs/PRD.md by its ID (for example FR-12), test first.
argument-hint: "[requirement-id]"
disable-model-invocation: true
---

Implement requirement $ARGUMENTS from `docs/PRD.md`.

1. Find $ARGUMENTS in `docs/PRD.md` and read its user story and every acceptance criterion, plus the
   non-functional requirements (NFR-01 to NFR-05). If there's no requirement with that ID, stop and say so.
2. Read `CLAUDE.md` and the code you will change. Show a short plan: the files you'll change and the
   test you'll write for each acceptance criterion.
3. Write the tests first: pytest in `backend/tests/` for API behaviour, Vitest next to the component for
   storefront behaviour. Run them and confirm they fail for the expected reason.
4. Make the smallest change that makes them pass, following `CLAUDE.md`.
5. Run `npm test` and `npm run lint` and fix anything that fails. Never weaken or delete a test.
6. Finish with a table: acceptance criterion | test that covers it | result.

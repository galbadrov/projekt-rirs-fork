---
name: fixdesk-backend-tests
description: Uporabi pri pisanju ali posodabljanju Vitest testov v backend/test, posebej pri poslovnih pravilih, Express poteh in preverjanju pravic.
---

# Testi backenda FixDesk

1. Kriterije sprejema pretvori v opazne izide. Za matriko poslovnih pravil uporabi `it.each` s pričakovanji iz specifikacije.
2. Po vzoru `backend/test/auth.test.ts` zamenjaj modul `db.js` z `vi.mock` in preveri klice prek `vi.mocked`. Če vedenje vključuje validacijo in shranjevanje, preveri registrirano Express pot, odziv in vrednosti, poslane v Prisma. Uporabi lokalno vezavo na zanko in dinamična vrata, če test zažene HTTP strežnik.
3. Test naj uporablja sintetični `JWT_SECRET`, kadar uvozi avtentikacijsko kodo. Zaženi ciljno datoteko z `JWT_SECRET=fixdesk-local-test-secret-at-least-32 npm run test --prefix backend -- test/<ime>.test.ts`, nato celotne preverbe iz `AGENTS.md`.

# Načrt izvedbe

1. Preveri pogodbo `POST /api/tickets`, podatkovni model in prikaz prioritete v `TicketList.tsx`. Uporabi [fixdesk-api](../../../.agents/skills/fixdesk-api/SKILL.md).
2. S [fixdesk-backend-tests](../../../.agents/skills/fixdesk-backend-tests/SKILL.md) pokrij vseh devet kombinacij, neveljavne in manjkajoče stopnje ter poskus ročne nastavitve.
3. V `ticket.routes.ts` uporabi matriko, tipizirano z obstoječima enumoma `Level` in `Priority`. Po validaciji izračunano vrednost posreduj obstoječemu klicu `prisma.ticket.create`. Seznam že prikazuje in filtrira prioriteto iz API-ja.
4. Zaženi preverbe iz `AGENTS.md`. S Playwright MCP kot lokalni testni zaposleni oddaj zahtevek `HIGH` / `HIGH` in preveri oznako **Kritična** na seznamu.

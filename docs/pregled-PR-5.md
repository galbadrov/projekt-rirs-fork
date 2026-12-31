# Preizkus skilla pregled-skladnosti

Pregled [PR #5](https://github.com/galbadrov/projekt-rirs-fork/pull/5) na veji main zajema razliko `2de8789..73e3343`. Za US-10 nisem ugotovil potrjenih odstopanj. Za del integracije MCP manjka specifikacija.

| Zahteva | Dokaz ob združitvi | Presoja |
| --- | --- | --- |
| US-10, merili 1 in 2 ter pogodba API, ADR 0004 in 0006 | `backend/src/routes/user.routes.ts:49–69` | Prisma poizveduje po aktivnih tehnikih, šteje povezane OPEN in IN_PROGRESS, ohrani ničle in vrne JSON po imenu in ID. |
| US-10, merilo 3 | `frontend/src/components/TicketList.tsx:151`, `frontend/src/App.tsx:148–155`, `frontend/src/components/TechnicianWorkload.tsx:26–56` | Dodelitev in ročna osvežitev sprožita nov GET. |
| US-10, merilo 4 in ADR 0005 | `frontend/src/App.tsx:148`, `backend/src/routes/user.routes.ts:43–46`, `backend/src/middleware/auth.middleware.ts:11–86` | Prikaz je omejen na administratorja. Strežnik preveri prijavo in vlogo ter loči 401 in 403. |
| US-10, merilo 5 | `frontend/src/components/TechnicianWorkload.tsx:58–63` | Nalaganje, napaka in prazen seznam imajo ločena sporočila. |
| MCP in ADR 0005 | `backend/src/create-mcp-user.ts:15–22`, `mcp-server/src/api.ts:39–59` | Namenski račun uporablja bcrypt, vlogo EMPLOYEE in prijavo prek API. Ni mogoče presoditi, ali naj ima vsak uporabnik ločen račun MCP. Dopolniti je treba specifikacijo lastništva zahtevkov pri uporabi MCP. |

Pregled kode sem dopolnil z zagonom testov backenda, vključno z `backend/test/technician-workload.test.ts`. Testi z nadomeščenim dostopom do podatkov ne dokazujejo osvežitve med dvema sejama. Za to merilo priporočam dodaten test z dvema kontekstoma brskalnika.

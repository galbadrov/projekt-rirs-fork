# Preverjanja PR v main

CI/CD za vsak PR poleg obstoječih lint, build in test zažene tri opravila. Rezultati in povezave do artefaktov so v komentarju PR. Za PR iz drugega forka poroča ločen workflow na privzeti veji. Ta bere le metapodatke GitHub Actions, brez zagona kode ali odpiranja artefaktov iz forka.

## E2E

Playwright v Chromiumu uporablja zgrajeni frontend, Express in začasni PostgreSQL. Preveri sejo, prioriteto in opis oddanega zahtevka, iskanje in ponastavitev filtrov, trajnost komentarja ter dodelitev in reševanje. Vsak scenarij uporablja svoj kontekst in ustvari lastne zahtevke. Na voljo je poročilo HTML, ob padcu še artefakt WebM.

Lokalno uporabi Node 24, pripravljene odvisnosti po AGENTS.md ter svežo, izključno testno bazo. Nastavi DATABASE_URL, JWT_SECRET in SEED_USER_PASSWORD (vsaj 12 znakov). Seed ponastavi testne račune. Vrata 3196 morajo biti prosta.

```sh
(cd backend && npx prisma migrate deploy --config prisma7.config.ts && npx tsx src/seed.ts)
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c "INSERT INTO categories(name,description) VALUES ('IT','Test') ON CONFLICT DO NOTHING;"
npm run build --prefix backend
VITE_API_URL='' npm run build --prefix frontend
(cd e2e && npm ci && npx playwright install chromium && npm test)
```

## Analiza

`bash .github/scripts/mega.sh origin/main` uporabi Docker. Vhod so spremenjene datoteke JS/TS med osnovo in trenutnim commitom. Tako tudi projektni orodji JSCPD in Semgrep ne pregledujeta nespremenjene kode. Za Trivy so vedno priloženi manifesti in zaklepi različic vseh štirih paketov. Prag JSCPD je 5 %, Trivy blokira visoko in kritično resnost. ESLint preverja tudi prazne catch, nedokončane implementacije in izločene teste. Semgrep preverja nevarne poizvedbe Prisma, preusmeritve Express, neposredno vstavljanje HTML in eval.

## Agenti

Opravilo agent-scan vedno preveri seznam sprememb. Le ob spremembi konfiguracije zažene statični pregled spremenjenih datotek in Cisco AI Skill Scanner za prizadete mape s SKILL.md. Visoka in kritična tveganja ustavijo opravilo. Strežniki MCP se ne zaganjajo. Dovoljena sta projektni strežnik in izolirani Playwright s pripeto različico. Ob novem strežniku preveri ukaz in posodobi dovoljen seznam.

Po združitvi uporabi [pregled-skladnosti](../.agents/skills/pregled-skladnosti/SKILL.md). [Primer pregleda PR #5](pregled-PR-5.md).

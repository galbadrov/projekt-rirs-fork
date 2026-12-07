# FixDesk MCP

Lokalni strežnik MCP uporablja uradni TypeScript SDK in transport `stdio`. Orodja kličejo obstoječi REST API FixDesk. Za vsak klic se namenski račun prijavi prek `POST /api/auth/login`, prejeti prijavni piškotek pa strežnik uporabi pri klicu API-ja. [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk/tree/v1.x)

## Namestitev in račun

1. Uporabi Node.js 24. Pripravi lokalni PostgreSQL, izvedi migracije in zaženi backend po [glavnem README-ju](../README.md#4-nastavitev-okoljskih-spremenljivk). Za primer oddaje mora baza vsebovati vsaj eno kategorijo.
2. V korenu repozitorija namesti odvisnosti in zgradi backend.

   ```sh
   npm ci --prefix mcp-server
   npm run build --prefix backend
   ```

3. V razvojnem terminalu, kjer je nastavljen `DATABASE_URL` za isto bazo kot backend, izberi nov e-poštni naslov in ustvari račun. Geslo nastavi prek okoljskih spremenljivk. Primer spodaj ustvari naključno geslo za prvi zagon. Isto geslo uporabi ob naslednjih zagonih MCP.

   ```sh
   export FIXDESK_MCP_EMAIL='agent@fixdesk.local'
   export FIXDESK_MCP_SECRET="$(openssl rand -hex 24)"
   node backend/dist/create-mcp-user.js
   ```

   Skripta enkrat ustvari ločen račun `EMPLOYEE` in v bazo zapiše zgoščeno geslo bcrypt. Če naslov že obstaja, ga skripta pusti pri miru. Poverilnice obdrži zunaj repozitorija.

4. V terminalu s tema okoljskima spremenljivkama nastavi izvor API-ja in zaženi Codex. `FIXDESK_API_URL` je izbiren in privzeto kaže na `http://localhost:3000`. Za oddaljeni backend uporabi izvor HTTPS.

   ```sh
   export FIXDESK_API_URL='http://localhost:3000'
   sh mcp-server/codex.sh mcp get fixdesk
   sh mcp-server/codex.sh
   ```

   V seji odpri `/mcp` in preveri strežnik `fixdesk`. Skripta posreduje projektno nastavitev prek `codex -c`. Odjemalec, ki podpira `.mcp.json`, lahko uporabi [konfiguracijo v korenu](../.mcp.json), če procesu posreduje navedene okoljske spremenljivke. Za neposredni zagon prek odjemalca `stdio` uporabi `node mcp-server/src/index.ts`. [Nastavitev MCP v Codexu](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Orodja

| Orodje | Argumenti | Učinek |
| --- | --- | --- |
| `list_categories` | `{}` | Vrne imena in ID-je kategorij. |
| `list_tickets` | Izbirni `q` (1–200 znakov), `status`, `priority` in `limit` (1–100, privzeto 20). | Vrne `total` in do `limit` zahtevkov namenskega računa. `q` sprejme številko, tudi z znakom `#`, ali del naslova oziroma opisa. |
| `create_ticket` | `title` (1–200 znakov), `description` (1–10.000 znakov), pozitiven celoštevilski `categoryId`, `impact` in `urgency` (`LOW`, `MEDIUM`, `HIGH`). | Odda zahtevek v imenu računa MCP in vrne podatke shranjenega zahtevka. |

`status` sprejme `OPEN`, `IN_PROGRESS`, `RESOLVED` ali `CLOSED`. `priority` sprejme `LOW`, `MEDIUM`, `HIGH` ali `CRITICAL`. Strežnik pred klicem API-ja preveri argumente z Zodom. FixDesk preveri obstoječo kategorijo, vlogo in dostop računa ter določi prioriteto novega zahtevka.

## Vir

`fixdesk://ticket-model` je vir Markdown s ključnimi polji, življenjskim ciklom zahtevka, prioritetami in pravicami. [Vsebina vira](resources/ticket-model.md)

## Primer uporabe z agentom

> Uporabi MCP FixDesk. Poišči ID kategorije Omrežje, nato oddaj sintetični zahtevek »MCP preizkus: testni izpad VPN« s srednjim vplivom in visoko nujnostjo. Poišči novi zahtevek po številki, ki jo vrne oddaja, in sporoči njegov ID, status in prioriteto.

Agent naj uporabi `list_categories`, `create_ticket` in `list_tickets`. Če v lokalni bazi ni kategorije Omrežje, v pozivu uporabi ime obstoječe kategorije.

### Izvedeni preizkus

Codex je 7. decembra 2026 prek svojega App Serverja z izvedbo `mcpServer/tool/call` poklical registrirani strežnik FixDesk. MCP je uporabil dejanski Express API in ločen račun zaposlenega v začasni lokalni bazi s sintetičnimi podatki.

| Klic v Codexu | Rezultat |
| --- | --- |
| `list_categories({})` | Kategorija **Omrežje**, ID `1`. |
| `create_ticket(…)` s kategorijo `1`, vplivom `MEDIUM` in nujnostjo `HIGH` | Oddan zahtevek **#8**, status `OPEN`, prioriteta `HIGH`. |
| `list_tickets({"q":"#8"})` | En zadetek, zahtevek **#8** prijavitelja **FixDesk MCP**. |

Branje vira in omejitev dostopa sta bila preverjena tudi prek odjemalca SDK. Iskanje po obstoječem zahtevku drugega zaposlenega je vrnilo nič zadetkov.

## Preverjanje

```sh
npm run typecheck --prefix mcp-server
npm run test --prefix mcp-server
```

Test prek `stdio` preveri objavo vseh orodij in vira, prijavo s piškotkom, zaporedje branja in zapisa, kombiniranje filtrov ter zavrnitev neveljavnih argumentov na lokalnem nadomestku API-ja.

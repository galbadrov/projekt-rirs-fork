# Agentno programiranje s Codex CLI

## Priprava seje

1. Uporabi različico [Codex CLI](https://developers.openai.com/codex/cli), ki podpira profile dovoljenj in `PostToolUse` za `apply_patch`. Priprava je bila preverjena z različico `0.174.0-alpha.17` in Node.js 24.
2. Zaženi `codex` iz korena repozitorija. Preden projektu zaupaš, preglej `.codex/config.toml`, `.codex/hooks.json` in projektna pravila v `.codex/rules/`. Projektni profil `fixdesk`, MCP in pravila se naložijo za zaupanja vreden projekt. [Profili dovoljenj](https://learn.chatgpt.com/docs/permissions)
3. V `/hooks` preglej in potrdi hook ESLint. Po spremembah TypeScripta prek `apply_patch` hook zažene ESLint nad datotekami iz popravka v `backend/src/`, `backend/test/` in `frontend/src/`. Celotne preverbe pred oddajo zaženi po [AGENTS.md](../AGENTS.md#preverjanje-pred-oddajo). [Codex hooks](https://learn.chatgpt.com/docs/hooks)

Profil omejuje branje `.env`, pogostih variant, datotek s ključi in `~/.ssh` v lokalnem sandboxu. Uporabi predlogi `.env.example`. Profil omogoča lokalno zanko za samodejne API teste in v omrežnem posredniku dovoljuje `localhost` ter `127.0.0.1`. Dostop do registra paketov in razvojni zagon z lastno lokalno konfiguracijo izvedi prek ustrezne odobritve ali v ločenem terminalu. Pravila veljajo za ukaze, pri katerih Codex uporabi preverjanje pravil. Playwright MCP ima ločen nabor dovoljenih orodij in izoliran profil brskalnika. [Codex rules](https://learn.chatgpt.com/docs/agent-configuration/rules)

## Playwright MCP

Iz korena v terminalu pripravi Chromium, ki ga uporablja pripeta različica strežnika.

```sh
npx --yes @playwright/mcp@0.0.86 install-browser chrome-for-testing
codex mcp get playwright
```

Za lokalni Playwright MCP zadostuje namestitev paketa in Chromiuma. Zaženi aplikacijo po [README](../README.md#4-nastavitev-okoljskih-spremenljivk), z vsaj eno kategorijo in lokalnim testnim računom zaposlenega. Strežnik je v projektu nastavljen za `localhost:5173` in `localhost:3000`. Znotraj Codexa na `/mcp` preveri povezavo s strežnikom in agentu naroči naslednji preizkus.

> Uporabi Playwright MCP in odpri http://localhost:5173. Prijavi se z lokalnim testnim računom zaposlenega. Oddaj nov zahtevek z vplivom Visok in nujnostjo Visoka. Na seznamu zahtevkov preveri oznako **Kritična** in osveži stran, da potrdiš shranjeno vrednost.

Pri preizkusu uporabi sintetične podatke. Za konfiguracijo in seznam orodij glej [Playwright MCP](https://github.com/microsoft/playwright-mcp).

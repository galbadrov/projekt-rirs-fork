# Opravila · US-10

- [x] Zapiši sprejemne kriterije, pogodbo API-ja in tehnični načrt.
- [x] Dodaj API pot in preveri odzive ter pogoje poizvedbe z Vitestom.
- [x] Dodaj administratorski prikaz in osveževanje vrednosti.
- [x] Preveri uporabniški tok v lokalni aplikaciji in izvedi preverbe iz `AGENTS.md`.

V Chromu je administrator videl aktivna tehnika z obremenitvama 0 in 2. Po dodelitvi testnega zahtevka se je 0 samodejno spremenila v 1. Po rešitvi drugega zahtevka v ločeni seji se je ob ročni osvežitvi 2 spremenila v 1. Zaposleni pregleda ni videl.

Preizkus je uporabil dejanski Express API in začasno testno bazo PGlite. Chromium se prek Playwright MCP na tem macOS-u zaradi omejitve sistemskega klica za vrata Mach ni zagnal, zato je bil uporabniški tok izveden v že delujočem Chromu.

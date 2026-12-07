# Tehnični načrt · US-10

1. V usmerjevalniku uporabnikov dodaj pot za pregled obremenjenosti. Uporabi obstoječa `requireAuth` in `requireRole("ADMIN")`.
2. Uporabi Prisma `findMany` z omejitvijo na aktivne tehnike in obstoječo relacijo `assignedTickets`. Filtrirani `_count` prešteje dodeljene zahtevke s statusom `OPEN` ali `IN_PROGRESS` ter vključi tehnike brez takšnih zahtevkov.
3. Na nadzorni plošči pred seznamom zahtevkov prikaži administratorski pregled. Ob ročni osvežitvi in uspešni dodelitvi zahtevka ponovno pridobi števila.
4. Z Vitestom preveri pogodbo API-ja, poizvedbo in omejitve dostopa. S Playwright MCP preveri prikaz za administratorja, osvežitev po dodelitvi in skrit pregled za zaposlenega.
5. Izvedi preverbe iz `AGENTS.md` in zabeleži rezultate ter potek dela v pull requestu.

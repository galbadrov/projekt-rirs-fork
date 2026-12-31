# plan.md – Načrt izvedbe

Predvidena pot `docs/specs/issue-N/plan.md`.

## 1. Dogovorjene datoteke

| Datoteka | Namen |
| --- | --- |
| `frontend/src/components/TechnicianWorkload.tsx` | Kontrole, stanje izbire, povzetek in prikaz rezultatov |
| `frontend/src/components/workloadView.ts` | Tipi in čista funkcija za pripravo pregleda |
| `frontend/src/components/workloadView.test.ts` | Enotski testi Vitest |

Dokumentacija obsega `spec.md`, `plan.md` in `tasks.md` v `docs/specs/issue-N/`. Implementacijske spremembe so omejene na tri navedene datoteke v `frontend`.

## 2. Čista funkcija za pripravo podatkov

V `workloadView.ts` prenesti obstoječi tip `Technician` brez spremembe njegovih polj. Izvoziti tip za pet dovoljenih načinov urejanja in funkcijo `buildWorkloadView`.

Predlagana pogodba funkcije je `buildWorkloadView(technicians, search, sort)`.

- `technicians` je polje `readonly Technician[]`.
- `search` je iskalni izraz tipa `string`.
- `sort` je ena od vrednosti `default`, `nameAsc`, `nameDesc`, `countAsc`, `countDesc`.
- Rezultat vsebuje `rows`, `technicianCount` in `totalActiveTicketCount`.

### Postopek

1. Iskalni izraz normalizirati z `trim()` in `toLocaleLowerCase('sl-SI')`.
2. Imena primerjati z enako pretvorbo velikosti črk in `includes()`.
3. Ustvariti novo polje filtriranih rezultatov, tudi kadar je izraz prazen.
4. Pri privzetem načinu ohraniti zaporedje filtriranih elementov.
5. Za primerjavo imen uporabiti `Intl.Collator('sl-SI', { sensitivity: 'accent' })`, ki prezre velikost črk in razlikuje diakritične znake.
6. Pri številčnem urejanju uporabiti razliko števil. Ob izenačenju vedno uporabiti naraščajočo primerjavo imen.
7. Ohraniti stabilni vrstni red pri enakih primerjalnih vrednostih.
8. Izračunati število vrstic in vsoto zahtevkov z začetno vrednostjo nič.

Funkcija ne spreminja vhodnega polja ali njegovih elementov, ne uporablja Reactovega stanja in nima stranskih učinkov.

## 3. Vključitev v komponento

- Uvoziti skupni tip in čisto funkcijo.
- Dodati lokalno stanje za iskalni izraz ter način razvrščanja.
- Prikaz izpeljati iz `technicians`, iskalnega izraza in načina razvrščanja. Izpeljanih vrstic in povzetka ne hraniti v dodatnem stanju.
- Po potrebi uporabiti `useMemo` s temi tremi odvisnostmi.
- Dodati označen `input` vrste `search`, izbirnik `select` in gumb `type="button"` za ponastavitev.
- Iskanje in razvrščanje naj ostaneta zunaj odvisnosti obstoječega učinka za pridobivanje podatkov.
- Ponastavitev spremeni samo lokalno izbiro.
- Ohraniti `refreshKey`, `manualRefreshKey`, `AbortController`, preverjanje uspešnosti odgovora in `credentials: "include"`.

## 4. Prikaz in dostopnost

Prednostni vrstni red prikaza je naslednji.

| Pogoj | Prikaz |
| --- | --- |
| `loading` | Obstoječe sporočilo o nalaganju |
| `!loading && error` | Obstoječe sporočilo o napaki |
| Uspeh in `technicians.length === 0` | Ničelni povzetek in prazna baza |
| Uspeh, neprazen vir in `rows.length === 0` | Ničelni povzetek in sporočilo brez zadetkov |
| Uspeh in `rows.length > 0` | Povzetek in tabela filtriranih vrstic |

Kontrole povezati z vidnimi oznakami prek `htmlFor` in ustreznih identifikatorjev. Za povzetek uporabiti `aria-live="polite"` in `aria-atomic="true"`. Ohraniti ključe vrstic `technician.id`, obstoječe razrede in semantiko tabele.

## 5. Tveganja in ukrepi

| Tveganje | Ukrep | Preverjanje |
| --- | --- | --- |
| Razvrščanje spremeni izvorno zaporedje | Urejanje novega polja | Test zamrznjenega vhoda in povratka na privzeto urejanje |
| Napačen vrstni red slovenskih imen | Slovenski `Intl.Collator` | Test imen s Č, Š in Ž |
| Padajoča smer obrne tudi izenačena imena | Smer uporabiti samo pri primarnem številčnem kriteriju | Test izenačenj za obe smeri |
| Ničelni zahtevki izginejo zaradi preverjanja resničnosti | Neposreden prikaz števil in seštevanje od nič | Test ničelnih vrednosti |
| Povzetek uporablja nefiltrirane podatke | Izračun iz `rows` v isti funkciji | Test delnega zadetka in praznega rezultata |
| Prazna baza se zamenja s stanjem brez zadetkov | Ločeno preverjanje izvornega in filtriranega polja | Ročno preverjanje obeh stanj |
| Osvežitev izgubi izbiro ali sproži dodatne klice | Ločeno lokalno stanje in nespremenjene odvisnosti učinka | Preverjanje obeh vrst osvežitve in omrežnega prometa |
| Zastareli odgovor prepiše aktualne podatke | Ohranitev preklica zahtevkov | Preverjanje hitrih zaporednih osvežitev |
| Regresija dostopnosti | Izvorne HTML-kontrole in povezane oznake | Tipkovnica in pregled dostopnih imen |
| Sprememba dovoljenj ali pogodbe API | Brez posegov v dostop in strežnik | Pregled sprememb in preverjanje dostopa po vlogah |

## 6. Načrt preverjanj

### Enotski testi Vitest

| ID | Primer | Pričakovani rezultat |
| --- | --- | --- |
| T01 | Prazen izraz in privzeto urejanje | Vsi tehniki v vrstnem redu API |
| T02 | Izraz iz samih presledkov | Vsi tehniki |
| T03 | Del imena, drugačna velikost črk in obrobni presledki | Samo ustrezni tehniki |
| T04 | Iskanje slovenskih črk | Pravilno ujemanje ne glede na velikost črk |
| T05 | Iskanje brez zadetkov | Prazne vrstice in obe vrednosti povzetka nič |
| T06 | Prazno vhodno polje | Prazne vrstice in obe vrednosti povzetka nič |
| T07 | Imena naraščajoče in padajoče | Pravilen slovenski abecedni vrstni red |
| T08 | Števila 0, 2 in 10 v obeh smereh | Pravilna številčna razvrstitev |
| T09 | Enako število zahtevkov | Imena naraščajoče v obeh smereh |
| T10 | Enaka imena in števila, različni identifikatorji | Stabilni relativni vrstni red |
| T11 | Filtriranje skupaj z razvrščanjem | Pravilne vrstice, število in vsota |
| T12 | Vsi tehniki imajo nič zahtevkov | Vsi ostanejo prikazani, vsota je nič |
| T13 | Zamrznjeno vhodno polje in elementi | Funkcija ne spreminja vhoda |
| T14 | Zaporedni izračuni z različnimi možnostmi in povratkom na privzeto | Obnovljen prvotni vrstni red |

### Integracijska in ročna preverjanja

- Preveriti začetni prikaz, sprotno iskanje, vseh pet možnosti urejanja ter ponastavitev.
- Preveriti povzetek ob polnem, filtriranem in praznem naboru.
- Preveriti nalaganje, napako, ponovno uspešno nalaganje, prazno bazo in stanje brez zadetkov.
- Preveriti ohranitev izbire ob ročni osvežitvi in spremembi `refreshKey` z drugačnimi podatki.
- Preveriti, da iskanje, razvrščanje in ponastavitev ne sprožajo zahtevkov API.
- Preveriti dostopnost s tipkovnico, dostopna imena kontrol in obveščanje o spremembah povzetka.
- Preveriti dostop administratorja ter ohranitev obstoječe omejitve za druge vloge.
- Izvesti ciljne teste Vitest, obstoječe teste uporabniškega vmesnika, preverjanje tipov in razpoložljiva projektna preverjanja.

## 7. Pregled in odobritev

Pregledovalec v ločeni seji pregleda celotno spremembo glede na MS-01–MS-10, regresije, dovoljenja in teste. Za vsako ugotovitev navede datoteko, konkretno lokacijo ter predlagani popravek. Nerešena težava preprečuje odobritev.

Po največ dveh popravkih ali ob oznaki `needs-human` delo prevzame človek. Zahtevek je `Feature` in `size:large`, zato samodejna združitev ni dovoljena. Človek mora potrditi zadnji SHA ob uspešnih preverjanjih aktualne različice.

## 8. Predpostavke in stanje

Pri izenačenju števila zahtevkov je izbrano naraščajoče urejanje imen tudi pri padajočem številčnem urejanju. Za imena je izbrana slovenska abeceda. Dokumenti so pripravljeni kot vsebina strukturiranega rezultata. Datoteke niso zapisane in preverjanja niso izvedena.

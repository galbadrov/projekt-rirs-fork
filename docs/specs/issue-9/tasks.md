# tasks.md – Seznam opravil

Predvidena pot `docs/specs/issue-9/tasks.md`.

## 1. Specifikacija in priprava

- [x] Potrditi razvrstitev `Feature` in edino oznako velikosti `size:large`.
- [x] Opredeliti merila sprejema MS-01–MS-10.
- [x] Pripraviti načrt izvedbe, tveganja in načrt preverjanj.
- [x] Pripraviti seznam opravil.
- [x] Pred implementacijo shraniti tri dokumente Markdown v `docs/specs/issue-9/`.

## 2. Logika pregleda

Datoteka `frontend/src/components/workloadView.ts`.

- [x] Opredeliti skupni tip `Technician` in tip petih načinov razvrščanja.
- [x] Implementirati čisto funkcijo `buildWorkloadView`.
- [x] Dodati normalizacijo izraza in iskanje po podnizu imena.
- [x] Ohraniti privzeti vrstni red in nespremenljivost vhodnih podatkov.
- [x] Implementirati abecedno razvrščanje v obeh smereh.
- [x] Implementirati številčno razvrščanje v obeh smereh z izenačenjem po imenu.
- [x] Izračunati število prikazanih tehnikov in vsoto zahtevkov.
- [x] Zagotoviti pravilno obravnavo ničelnih vrednosti in praznega nabora.

Merila MS-01–MS-04 in MS-10.

## 3. Enotski testi

Datoteka `frontend/src/components/workloadView.test.ts`.

- [x] Pripraviti podatke z različnimi imeni, slovenskimi znaki, izenačenji in ničelnimi vrednostmi.
- [x] Pokriti privzeto urejanje, normalizacijo in iskanje s T01–T04.
- [x] Pokriti prazne rezultate s T05–T06.
- [x] Pokriti vse smeri urejanja in izenačenja s T07–T10.
- [x] Pokriti kombinirano filtriranje, povzetek in ničelne vrednosti s T11–T12.
- [x] Pokriti nespremenljivost vhoda in obnovitev vrstnega reda API s T13–T14.
- [x] Izvesti ciljne teste Vitest in odpraviti ugotovljene napake.

Merila MS-01–MS-05 in MS-10.

## 4. Uporabniški vmesnik

Datoteka `frontend/src/components/TechnicianWorkload.tsx`.

- [x] Uvoziti skupni tip in funkcijo za izračun pregleda.
- [x] Dodati lokalno stanje iskalnega izraza in razvrščanja.
- [x] Dodati dostopno označeno iskalno polje in izbirnik petih možnosti.
- [x] Dodati gumb za ponastavitev obeh nastavitev.
- [x] Povezati prikazane vrstice s čisto funkcijo.
- [x] Dodati dostopen povzetek prikazanih tehnikov in zahtevkov.
- [x] Ločiti prazno bazo od stanja brez zadetkov.
- [x] Ohraniti prikaz nalaganja, napake, ničelnih vrednosti in semantiko tabele.
- [x] Ohraniti izbiro ob obeh vrstah osveževanja.
- [x] Ohraniti obstoječo pogodbo API, preklic zahtevkov in omejitev `ADMIN`.

Merila MS-01–MS-09.

## 5. Preverjanje celotne spremembe

- [ ] Izvesti vse načrtovane enotske teste T01–T14.
- [ ] Izvesti razpoložljiva projektna preverjanja in preverjanje tipov.
- [ ] Preveriti kombinacije iskanja, razvrščanja in ponastavitve.
- [ ] Preveriti pravilnost povzetka po vsaki spremembi izbire.
- [ ] Preveriti vsa stanja nalaganja in rezultatov.
- [ ] Preveriti ročno in zunanjo osvežitev z novimi podatki.
- [ ] Preveriti hitro zaporedno osveževanje in zaščito pred zastarelimi odgovori.
- [ ] Preveriti odsotnost dodatnih omrežnih klicev ob lokalnih spremembah.
- [ ] Preveriti dostopnost kontrol, povzetka in tabele.
- [ ] Preveriti ohranitev dovoljenja `ADMIN` in pogodbe API.
- [ ] Potrditi, da spremembe ne segajo zunaj dogovorjenih datotek.

## 6. Neodvisni pregled in zaključek

- [ ] V ločeni seji pregledati celotno spremembo glede na MS-01–MS-10.
- [ ] Za vsako težavo navesti lokacijo in konkreten popravek.
- [ ] Odpraviti ugotovitve in ponoviti ustrezna preverjanja.
- [ ] Ob največ dveh popravkih ali `needs-human` predati delo človeku.
- [ ] Potrditi, da ni nerešenih ugotovitev.
- [ ] Preveriti uspešnost vseh zahtevanih preverjanj aktualnega SHA.
- [ ] Pridobiti človeško potrditev zadnjega SHA.
- [ ] Zaključiti zahtevek brez samodejne združitve.

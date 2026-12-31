# spec.md – Iskanje in razvrščanje obremenjenosti tehnikov

## Razvrstitev

- GitHub Issue Type `Feature`
- Velikost `size:large`
- Predvidena pot `docs/specs/issue-N/spec.md`
- Številka zahtevka ni podana. `N` predstavlja dejansko številko zahtevka.

## Namen

Administratorju omogočiti hitrejši pregled obremenjenosti tehnikov in lažje razporejanje dela z iskanjem, razvrščanjem in sprotnim povzetkom prikazanih podatkov.

## Obseg

Razširitev obstoječega pregleda `TechnicianWorkload` z lokalno obdelavo že pridobljenih podatkov. Pogodba API, dovoljenje `ADMIN` in način pridobivanja podatkov ostanejo nespremenjeni.

## Merila sprejema

### MS-01 – Privzeti prikaz

- Začetna iskalna vrednost je prazna.
- Privzeta možnost razvrščanja ohrani vrstni red API.
- Prikazani so vsi vrnjeni tehniki, vključno s tehniki z nič zahtevki.

### MS-02 – Iskanje

- Iskanje deluje po poljubnem podnizu `fullName`.
- Iskanje ne razlikuje velikih in malih črk ter prezre začetne in končne presledke iskalnega izraza.
- Prazen izraz ali izraz iz samih presledkov prikaže vse tehnike.
- Sprememba izraza sproti posodobi rezultate brez dodatnega zahtevka API.
- Iskanje ohrani izbrano razvrščanje.

### MS-03 – Razvrščanje

Administrator lahko izbere eno od petih možnosti.

| Možnost | Vrstni red |
| --- | --- |
| Privzeto | Vrstni red API |
| Ime A–Ž | Ime naraščajoče |
| Ime Ž–A | Ime padajoče |
| Najmanj zahtevkov | Število zahtevkov naraščajoče |
| Največ zahtevkov | Število zahtevkov padajoče |

- Število zahtevkov se primerja številčno.
- Pri enakem številu zahtevkov se imena v obeh smereh uredijo naraščajoče po slovenski abecedi.
- Pri popolnoma enakih primerjalnih vrednostih se ohrani relativni vrstni red API.
- Razvrščanje ne spremeni izvornega polja podatkov.

### MS-04 – Povzetek

- Po uspešnem nalaganju je prikazano število prikazanih tehnikov in vsota njihovih `activeTicketCount`.
- Povzetek uporablja isti nabor podatkov kot tabela.
- Vrednost nič je izrecno prikazana.
- Prazen nabor ima povzetek z nič tehniki in nič zahtevki.

### MS-05 – Ponastavitev

- Gumb »Ponastavi« počisti iskalni izraz in povrne privzeto razvrščanje.
- Povrne se celoten nabor v vrstnem redu API in ustrezen povzetek.
- Ponastavitev ne sproži omrežnega zahtevka.

### MS-06 – Stanja prikaza

- Med nalaganjem ostane obstoječe sporočilo z vlogo `status`.
- Ob napaki ostane obstoječe sporočilo z vlogo `alert`.
- Med nalaganjem ali napako se ne prikazujejo zastareli rezultati oziroma povzetek.
- Če API vrne prazno polje, se prikaže »Ni aktivnih tehnikov.«.
- Če API vrne tehnike, vendar filter nima zadetkov, se prikaže »Ni tehnikov, ki ustrezajo iskanju.«.
- V stanju brez zadetkov ostaneta iskanje in ponastavitev dostopna.
- Tabela se prikaže samo ob vsaj enem zadetku.

### MS-07 – Osveževanje

- Ročna osvežitev in sprememba `refreshKey` ohranita iskalni izraz ter izbrano razvrščanje.
- Po uspešni osvežitvi se filter, razvrščanje in povzetek izračunajo nad novimi podatki.
- Obstoječa zaščita pred zastarelimi odgovori in onemogočanje gumba za osvežitev med nalaganjem ostaneta ohranjena.

### MS-08 – Dostopnost

- Iskalno polje ima programsko povezano vidno oznako »Iskanje po imenu«.
- Izbirnik ima programsko povezano vidno oznako »Razvrsti po«.
- Vse kontrole so uporabne s tipkovnico.
- Ohranijo se naslov razdelka, `aria-labelledby`, semantična tabela in obstoječe oznake glav.
- Spremembe povzetka so dostopne bralnikom zaslona.

### MS-09 – Dovoljenja in API

- Dostop ostane omejen na obstoječo vlogo `ADMIN`.
- Pot `/api/users/technicians/workload`, vključevanje poverilnic in struktura odgovora ostanejo nespremenjeni.
- Iskanje in razvrščanje ne uvajata novih parametrov API ali omrežnih zahtevkov.

### MS-10 – Preverljivost

- Logika filtriranja, razvrščanja in povzemanja je implementirana v čisti funkciji.
- Enotski testi Vitest pokrijejo vse načine razvrščanja, iskanje, izenačenja, ničelne vrednosti, prazne rezultate in nespremenljivost vhoda.

## Zunaj obsega

- Spremembe strežnika, podatkovne baze ali dovoljenj.
- Straničenje, izvoz podatkov in trajno shranjevanje izbire.
- Spremembe drugih pregledov ali skupnih slogov.

# US-10 · Pregled obremenjenosti tehnikov

Kot IT administrator želim videti število nedokončanih zahtevkov za vsakega tehnika, da lahko delo razporedim glede na obremenjenost. [Uporabniška zgodba US-10](../../05-uporabniske-zgodbe.md#us-10--pregled-obremenjenosti-tehnikov)

## Sprejemni kriteriji

1. Administrator na nadzorni plošči vidi imena vseh aktivnih tehnikov in skupno število njihovih dodeljenih zahtevkov v stanjih `OPEN` in `IN_PROGRESS`. Prikaz vključuje tudi tehnike z nič zahtevki.
2. Zahtevki v stanjih `RESOLVED` in `CLOSED` ter nedodeljeni zahtevki ne vplivajo na število. Neaktivni tehniki in uporabniki drugih vlog se ne prikažejo.
3. Gumb **Osveži obremenjenost** pridobi trenutne vrednosti, tudi če sta se dodelitev ali stanje spremenila v drugi seji. Po uspešni dodelitvi v isti seji se prikaz osveži samodejno.
4. Zaposleni in tehniki ne vidijo pregleda. Backend zahtevo prijavljenega neadministratorja zavrne s 403, neprijavljeno zahtevo pa s 401.
5. Prikaz ima ločena stanja za nalaganje, napako in odsotnost aktivnih tehnikov.

## Pogodba API-ja

`GET /api/users/technicians/workload` vrne seznam objektov `{ id, fullName, activeTicketCount }`, urejen po imenu in nato po ID-ju. Če ni aktivnih tehnikov, vrne `[]`. Napake ohranijo obliko `{ message }`.

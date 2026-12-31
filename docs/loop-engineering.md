# FixDesk · od issueja do združitve

GitHub Actions sprejme ukaz, lokalni Codex generira spremembo in jo neodvisno pregleda, GitHub pa preveri teste in pravila za združitev. Oznaka @pullfrog je ukaz tega projekta. Izvajalec je Codex CLI s prijavo ChatGPT. Naročnina in prijava ostaneta na računalniku. Avtomatski commiti, PR in komentarji se objavijo z računom lastnika prek GitHub CLI.

## Uporaba

1. V Issues izberi Issue Type Bug, Task ali Feature in eno oznako size:small ali size:large. Opiši merila sprejema. Dodaj samostojno vrstico, npr. `Datoteke: frontend/index.html`. Imena do šestih datotek loči s presledki. Trenutni izvajalec podpira vhodno stran in komponente React, njihove sloge, pomožne funkcije in teste. Druga področja prevzame človek.
2. Lastnik na odprtem issueju objavi samostojen komentar `@pullfrog`. Workflow **FixDesk loop** doda oznako loop:queued. Proces na Macu vsakih 90 sekund prevzame delo v vrstnem redu številk. Če je Mac ugasnjen, zahteve počakajo. Med aktivnim delom računaj na porabo naročnine Codex.
3. Večji posegi dobijo najprej commit z načrtom, Feature še specifikacijo in naloge. Implementator vrne strukturirane zamenjave. Proces preveri poti in enoličnost zamenjav ter ustvari vejo loop/N in PR s Closes #N. Kode iz PR lokalno ne zaganja. Neodvisna seja pregleda diff brez zgodovine implementatorja in objavi oceno za konkretni SHA. CI zažene teste. Po največ dveh popravkih ali ob napaki sledita needs-human in predaja.
4. Združitev majhnega Bug ali Task zahteva uspešen neodvisen pregled in vsa preverjanja. Med dovoljenimi potmi ni infrastrukture, testov, prijave, konfiguracije agenta ali odvisnosti. Veliki PR, Feature, občutljive in neprepoznane spremembe vedno čakajo na ročno odločitev. Za PR zunaj zanke velja enaka človeška kontrola.
5. Prekinitev je mogoča z oznako needs-human na PR ali issueju. Za odobritev uporabi GitHub Review → Approve z računom sodelavca s pravico pisanja. Ker GitHub lastniku lastnega PR ne dovoli odobriti z Review, lahko lastnik po pregledu objavi nov komentar `@pullfrog approve CEL_40_MESTNI_SHA` na PR in ga ročno združi. Ukaz `@pullfrog stop CEL_40_MESTNI_SHA` prekliče odobritev. Ob spremembi SHA stara potrditev ne zadostuje. Za dokončno prekinitev odstrani loop:queued.

## Zaščita main in vrsta

Zahtevani so lint, build, test, e2e, megalinter, agent-scan in status loop-policy. Politika izhaja iz main, brez izvajanja kode PR. GitHub Merge Queue je [na voljo organizacijam](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue). Osebni fork uporablja zaporedno združevanje z zahtevo po posodobljeni veji, ponovnim pregledom in preverjanjem SHA. V organizaciji prilagodi REPO in OWNER v policy.py, omogoči pravilo merge_queue za main s po enim PR na skupino in metodo squash. Dogodek merge_group ponovno zažene CI in preveri potrditev. Po selitvi znova namesti lokalni proces.

## Namestitev na Macu

Uporabi preverjeno različico main. Potrebni so Python >=3.11, Node.js, npm, prijavljen gh z dostopom do repozitorija ter prijava Codex. Poverilnic ne kopiraj v repozitorij. Za namestitev in posodobitve uporabi spodnje ukaze. Pred posodobitvijo ustavi obstoječo kopijo.

```sh
python3 -B -m unittest discover -s .github/loop
python3 .github/loop/install-macos.py
launchctl print gui/$(id -u)/io.fixdesk.codex-loop
# Zaustavitev in odstranitev samodejnega zagona
python3 .github/loop/install-macos.py stop
```

Dnevnika worker.log in error.log ter ločena kopija programa so v ~/Library/Application Support/FixDeskLoop. Lokalna kopija se ob menjavi veje ne spremeni. Ob predaji preveri dnevnik in PR, popravi ročno ter potrdi zadnji SHA.

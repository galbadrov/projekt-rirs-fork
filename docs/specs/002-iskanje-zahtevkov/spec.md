# US-08 · Iskanje zahtevkov

Kot IT administrator želim iskati zahtevke po številki, naslovu ali opisu, da hitro najdem prijavo, ki jo moram obravnavati. [Uporabniška zgodba US-08](../../05-uporabniske-zgodbe.md#us-08--iskanje-zahtevkov)

## Sprejemni kriteriji

1. Administrator v pogledu **Vsi zahtevki** odda iskalno poizvedbo. `42` in `#42` poiščeta zahtevek s točno številko 42.
2. Besedilna poizvedba poišče del naslova ali opisa brez razlikovanja velikih in malih črk. Znaki, kot sta `%` in `_`, so navaden del besedila.
3. Iskanje lahko uporabi skupaj s filtroma statusa in prioritete. Vsak rezultat izpolnjuje iskalni pogoj in oba izbrana filtra.
4. Rezultati so omejeni na dostop prijavljenega uporabnika. Če zaposleni ali tehnik uporabi API neposredno, dobi samo svoje oziroma dodeljene zahtevke.
5. Če oddana poizvedba nima zadetkov, se prikaže »Ni najdenih zahtevkov«. Prazno iskanje in gumb **Ponastavi filtre** omogočata vrnitev na seznam. Okoliški presledki se pri iskanju prezrejo.

## Pogodba API-ja

`GET /api/tickets` sprejme izbirni parameter `q` z največ 200 znaki po obrezu. Ponovljen ali predolg parameter ter poizvedba z ničelnim znakom sprožijo HTTP 400. Če je poizvedba sestavljena samo iz števk z izbirnim začetnim znakom `#`, API išče po ID-ju. Številka zunaj razpona ID-ja vrne prazen seznam. Prazna poizvedba uporabi obstoječi prikaz seznama.

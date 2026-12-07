# US-02 · Samodejno določanje prioritete

Zaposleni ob oddaji IT zahtevka izbere vpliv in nujnost. FixDesk iz njiju določi prioriteto, da lahko podpora razvrsti zahtevke po resnosti. [Uporabniška zgodba US-02](../../05-uporabniske-zgodbe.md#us-02--samodejno-določanje-prioritete-mvp)

## Matrika

| Vpliv / nujnost | `LOW` | `MEDIUM` | `HIGH` |
| --- | --- | --- | --- |
| `LOW` | `LOW` | `LOW` | `MEDIUM` |
| `MEDIUM` | `LOW` | `MEDIUM` | `HIGH` |
| `HIGH` | `MEDIUM` | `HIGH` | `CRITICAL` |

Preslikava je simetrična. Dvig vpliva ali nujnosti lahko prioriteto ohrani ali zviša.

## Kriteriji sprejema

- Veljavna zahteva `POST /api/tickets` shrani prioriteto iz matrike, vrne HTTP 201 in v `ticket.priority` vrne shranjeno vrednost.
- Ob neveljavni ali manjkajoči stopnji API vrne HTTP 400 in ne ustvari zahtevka.
- Uporabnik odda vpliv in nujnost. Če odjemalec pošlje še polje `priority`, strežnik shrani svojo izračunano vrednost.
- Pravilo velja ob nastanku novega zahtevka. Obstoječi zahtevki ohranijo že shranjeno prioriteto.

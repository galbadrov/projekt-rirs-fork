# Zahtevki FixDesk

- Zahtevek ima številčni `id`, naslov `title`, opis `description` in kategorijo `categoryId`.
- `createdBy` kaže na prijavitelja, `assignedTo` pa na tehnika, če je zahtevek dodeljen.
- `impact` in `urgency` sta `LOW`, `MEDIUM` ali `HIGH`. FixDesk iz njune kombinacije določi prioriteto `LOW`, `MEDIUM`, `HIGH` ali `CRITICAL`.
- Zahtevek nastane v stanju `OPEN`. Dodeljeni tehnik ga prestavi v `IN_PROGRESS` in po vnosu rešitve v `RESOLVED`. Prijavitelj lahko rešeni zahtevek prestavi v `CLOSED`.
- Zaposleni vidi svoje zahtevke, tehnik dodeljene zahtevke in administrator vse. Namenski račun MCP ima vlogo zaposlenega in oddaja zahtevke v svojem imenu.
- Pred oddajo uporabi `list_categories` za veljaven ID kategorije. Za branje posameznega zahtevka uporabi `list_tickets` s številko zahtevka v argumentu `q`.

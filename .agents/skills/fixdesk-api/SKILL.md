---
name: fixdesk-api
description: Uporabi pri dodajanju ali spreminjanju Express končne točke FixDesk, vključno z validacijo vhodov, dostopom po vlogah in shranjevanjem zahtevkov.
---

# Sprememba REST API-ja FixDesk

1. Preberi kriterije v `docs/05-uporabniske-zgodbe.md`, ustrezni del `docs/03-podatkovni-model.md` in ADR 0005 ter 0006. Poišči pot v `backend/src/routes/` in njeno predpono v `backend/src/index.ts`.
2. Za zaščiteno pot uporabi `requireAuth`. Pri omejitvah po vlogah in lastništvu preveri `res.locals.user` ter povezavo s konkretnim zahtevkom. Obdrži obstoječi format napak `{ message }` in statusne kode.
3. Potrdi body, query ali params pred klicem Prisma. Sistemska polja, kot so prijavitelj, začetni status in izračunana prioriteta, sestavi na strežniku. V Prisma pošlji le dovoljena polja.
4. Preveri klice s frontenda, če se spremeni pogodba API-ja. Preveri uspeh in relevantne zavrnitve s skillom `fixdesk-backend-tests`. Za novo pot preveri tudi registracijo v `index.ts`.

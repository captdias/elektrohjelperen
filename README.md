# ElektroTrig — Trigonometri og Effekttrekanten

Interaktiv læringsapp på norsk for VG1/VG2 Elektro.

## Slik legger du appen ut på GitHub Pages

1. Last opp / push dette prosjektet til et GitHub-repository.
2. Åpne **Settings → Pages** i repositoryet på GitHub.
3. Under **Build and deployment → Source**, velg **GitHub Actions**.
4. GitHub bygger og publiserer appen automatisk fra `.github/workflows/deploy.yml` hver gang du pusher til `main` (eller `master`).
5. Appen bruker relative stier (`base: './'`) i produksjonsbygg, slik at den fungerer rett ut av boksen uansett hva repositoryet heter.

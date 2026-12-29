# FrugalFox Concierge — Leverance

**Klient:** Eksempel (fiktive data)  
**Periode:** 2026-01_2026-02  
**Kilde:** month-good-lunar.csv (lunar, delimiter ",")  
**Genereret:** 2026-12-29

## Overblik

- Transaktioner i pakken: 24 (CSV input: 24)
- Indtægter: 27.500,00 kr.
- Udgifter: 22.832,75 kr.
- Netto: 4.667,25 kr.
- Flagget til gennemgang: 7
- Bilag at kontrollere (over tærskel): 4 stk. (16.699,00 kr.)

## Datakvalitet — læs før videre videresendelse

- CSV'en indeholder flere måneder (2026-01, 2026-02) og --period var ikke angivet — alle gyldige rækker er medtaget. Brug --period YYYY-MM for én enkelt måned.
- 2 række(r) er markeret som mulig dublet (possible-duplicate) — er medtaget i summerne, tjek dem.

## Kategorier (udgifter)

| Kategori | Beløb |
|---|---:|
| Lokale/husleje | 13.000,00 kr. |
| Kontor | 3.298,00 kr. |
| Software | 1.498,00 kr. |
| Markedsføring | 1.200,00 kr. |
| Transport | 1.008,00 kr. |
| Repræsentation | 969,00 kr. |
| Diverse | 750,00 kr. |
| Mad/privat | 565,75 kr. |
| Forsikring | 345,00 kr. |
| Telefon/internet | 199,00 kr. |

## Kræver gennemgang og flag (7)

| Dato | Tekst | Beløb | Årsag / flag |
|---|---|---:|---|
| 2026-01-06 | NETTO AARHUS | -245,50 kr. | check-business-vs-personal; Grocery/personal (Netto) - review if business |
| 2026-01-10 | WOLT ORDER 5521 | -289,00 kr. | check-representation-rule; Food delivery (Wolt) - check representation rules |
| 2026-01-20 | SHELL STATION | -430,00 kr. | possible-duplicate; Fuel/transport (Shell) |
| 2026-01-20 | SHELL STATION | -430,00 kr. | possible-duplicate; Fuel/transport (Shell) |
| 2026-01-22 | REMA 1000 AARHUS | -320,25 kr. | check-business-vs-personal; Grocery/personal (Rema 1000) - review if business |
| 2026-01-28 | RESTAURANT NORD | -680,00 kr. | check-representation-rule; Meals - check SKAT representation rules |
| 2026-01-30 | UNKNOWN MERCHANT 9911 | -750,00 kr. | needs-review; No rule matched - review manually or use LLM suggestion |

## Bilag at kontrollere (tærskel: 1000 kr.)

| Dato | Tekst | Beløb | Kategori |
|---|---|---:|---|
| 2026-01-15 | HUSLEJE KONTO | 6.500,00 kr. | Lokale/husleje |
| 2026-02-15 | HUSLEJE KONTO | 6.500,00 kr. | Lokale/husleje |
| 2026-01-26 | ELGIGANTEN A/S | 2.499,00 kr. | Kontor |
| 2026-01-18 | FACEBOOK ADS | 1.200,00 kr. | Markedsføring |

## Filer i pakken

| Fil | Indhold |
|---|---|
| `rapport.html` | Printbar dansk rapport med overblik, kategorier, flag og bilag at kontrollere |
| `transaktioner.csv` | Alle transaktioner (section="transaction") + kategorisumme og totaler (section=category_total/meta) |
| `kontobilag.csv` | Rene transaktionsrækker (én linje pr. transaktion — kolonnen `Amount DKK` kan summeres direkte = netto) |
| `manglende-bilag.md` | Afkrydsningsliste over udgifter over tærsklen til at verificere mod dine bilag |
| `resume.md` | Dette overblik |

## Vigtigt

Denne pakke er et bogføringsforberedende overblik, ikke skatterådgivning, revision eller en officiel opgørelse. FrugalFox Concierge er ikke tilknyttet SKAT. Listen over bilag er alle udgifter over tærsklen (vi modtager ikke dine bilag) — kontrollér selv hvilke bilag der mangler, og verificér kategorier før bogføring. Kildedata slettes senest 30 dage efter levering, medmindre andet er aftalt skriftligt.

# FrugalFox Concierge — Leverance

**Klient:** Eksempel (fiktive data)  
**Periode:** 2026-01  
**Kilde:** month-good-lunar.csv (lunar, delimiter ",")  
**Genereret:** 2026-12-29

## Overblik

- Transaktioner i pakken: 20 (CSV input: 24)
- Indtægter: 27.500,00 kr.
- Udgifter: 15.638,75 kr.
- Netto: 11.861,25 kr.
- Flagget til gennemgang: 7
- Bilag at kontrollere (over tærskel): 3 stk. (10.199,00 kr.)
- Udeladt: 4 uden for valgt periode, 0 med ugyldig dato

## Datakvalitet — læs før videre videresendelse

- 4 transaktion(er) fra andre måneder er udeladt (perioden er 2026-01).
- 2 række(r) er markeret som mulig dublet — de er medtaget i summerne, så tjek dem.

## Kategorier (udgifter)

| Kategori | Beløb |
|---|---:|
| Lokale/husleje | 6.500,00 kr. |
| Kontor | 3.298,00 kr. |
| Markedsføring | 1.200,00 kr. |
| Transport | 1.008,00 kr. |
| Repræsentation | 969,00 kr. |
| Software | 804,00 kr. |
| Diverse | 750,00 kr. |
| Mad/privat | 565,75 kr. |
| Forsikring | 345,00 kr. |
| Telefon/internet | 199,00 kr. |

## Kræver gennemgang og flag (7)

| Dato | Tekst | Beløb | Årsag / flag |
|---|---|---:|---|
| 2026-01-06 | NETTO AARHUS | -245,50 kr. | Tjek om udgiften er privat eller erhvervsmæssig |
| 2026-01-10 | WOLT ORDER 5521 | -289,00 kr. | Repræsentation — tjek fradragsregler med bogholderen |
| 2026-01-20 | SHELL STATION | -430,00 kr. | Mulig dublet — tjek om posten er med to gange |
| 2026-01-20 | SHELL STATION | -430,00 kr. | Mulig dublet — tjek om posten er med to gange |
| 2026-01-22 | REMA 1000 AARHUS | -320,25 kr. | Tjek om udgiften er privat eller erhvervsmæssig |
| 2026-01-28 | RESTAURANT NORD | -680,00 kr. | Repræsentation — tjek fradragsregler med bogholderen |
| 2026-01-30 | UNKNOWN MERCHANT 9911 | -750,00 kr. | Ingen regel matchet — tjek kategorien |

## Bilag at kontrollere (tærskel: 1000 kr.)

| Dato | Tekst | Beløb | Kategori |
|---|---|---:|---|
| 2026-01-15 | HUSLEJE KONTO | 6.500,00 kr. | Lokale/husleje |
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

# EU-27 Public Sector Accounting Comparison

Interactive seminar tool for comparing public sector accounting frameworks, EPSAS readiness, and financial health across all 27 EU member states.

**Seminar:** Accounting in the Public Sector  
**Lecturer:** Ing. Anton Marci, PhD. (EUBA Bratislava)  
**Host:** Asst. Prof. Dr. Asta Saliene (Vilnius University)  
**Date:** 25 March 2026

## Features

- **Data Entry** - clickable country cards with dropdown fields for accounting basis, standards, consolidation, audit, public access, government debt, and budget balance
- **Rankings** - sortable EPSAS readiness ranking with 14-point scoring system (accrual + standards + consolidation + audit + public access)
- **Financial Health** - Maastricht compliance dashboard (debt/GDP max 60%, budget balance max -3%), debt per capita ranking, scatter plot quadrant map
- **Charts** - readiness bar chart, accrual adoption overview with color-coded country chips
- **Discussion** - 8 structured discussion questions + key EU sources

Slovakia and Lithuania are pre-filled as guided examples from the lecture.

## Student Handout

Download the research handout (printable, 2-page A4):  
[Seminar_EU27_Student_Handout.docx](./public/Seminar_EU27_Student_Handout.docx)

## Data Sources

- [Eurostat EPSAS Overview](https://ec.europa.eu/eurostat/web/epsas)
- [SWD(2025) 396 - Commission Progress Report on EPSAS](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=SWD:2025:396:FIN)
- [Eurostat Government Debt (gov_10dd_ggd)](https://doi.org/10.2908/GOV_10DD_GGD)
- [Eurostat Budget Balance (gov_10dd_edpt1)](https://ec.europa.eu/eurostat/databrowser/view/gov_10dd_edpt1)
- [Council Directive 2011/85/EU](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32011L0085)

## Setup

```bash
npm install
npm run dev
```

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or connect the GitHub repo to Vercel for automatic deployments.

## Tech Stack

- React 18 + Vite
- Tailwind CSS
- Recharts

## License

Educational use. Created for Erasmus+ teaching mobility at Vilnius University.

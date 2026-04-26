# Mental Hälsa Bland Universitetsstudenter i Indien

## Statistisk Dataanalys

Detta projekt analyserar mental hälsa bland universitetsstudenter i Indien med hjälp av statistiska metoder och en interaktiv webbapplikation.

---

## 📁 Projektstruktur

```
├── backend/
│   ├── database.js      # Databasanslutning och schema
│   ├── importData.js    # CSV-import med transformationer
│   ├── analysis.js      # Statistisk analys (EDA, korrelation, hypoteser)
│   ├── server.js        # Express-server och API
│   └── setup.js         # Initieringsskript
├── public/
│   ├── index.html       # Hemsida
│   ├── analys.html      # Dataanalys-sida
│   ├── visualisering.html # Visualiseringar
│   ├── slutsatser.html  # Slutsatser
│   ├── style.css        # Stilmall
│   └── app.js           # Frontend-logik
├── data/
│   └── student_depression_dataset.csv  # Rådata
├── database/
│   └── student.db       # SQLite-databas
├── package.json         # Node.js-beroenden
├── TODO.md             # Projektplan
├── RAPPORT.md          # Fullständig rapport
└── README.md           # Denna fil
```

---

## 🚀 Installation och Körning

### Steg 1: Installera beroenden

```bash
npm install
```

### Steg 2: Initiera databasen

```bash
node backend/setup.js
```

Detta skapar SQLite-databasen och importerar all data från CSV-filen.

### Steg 3: Starta servern

```bash
npm start
```

Eller direkt:

```bash
node backend/server.js
```

### Steg 4: Öppna webbapplikationen

Gå till [http://localhost:3000](http://localhost:3000) i din webbläsare.

---

## 📊 Funktioner

### Webbapplikation (4 sidor)

1. **Hem** – Projektöversikt och snabbstatistik
2. **Dataanalys** – Grundstatistik, korrelationer och hypotesprövning
3. **Visualiseringar** – Interaktiva diagram med Google Charts
4. **Slutsatser** – Nyckelinsikter och rekommendationer

### Statistiska Analyser

- **Deskriptiv statistik:** Medelvärde, median, standardavvikelse
- **Korrelationsanalys:** Pearson-korrelation med t-test
- **Hypotesprövning:** Welch's t-test med p-värden
- **Visualiseringar:** Stapeldiagram, histogram, spridningsdiagram, heatmap

---

## 🗄️ Databasschema

| Kolumn | Datatyp | Beskrivning |
|--------|---------|-------------|
| id | INTEGER | Unikt identifierare |
| gender | TEXT | Kön (Male/Female) |
| age | REAL | Ålder i år |
| city | TEXT | Stad |
| profession | TEXT | Yrke/roll |
| academicPressure | INTEGER | Akademiskt tryck (1-5) |
| workPressure | INTEGER | Arbetstryck (0-5) |
| cgpa | REAL | Studiepoäng (0-10) |
| studySatisfaction | INTEGER | Studietillfredsställelse (1-5) |
| jobSatisfaction | INTEGER | Jobbtillfredsställelse (0-5) |
| sleepDuration | REAL | Sömnlängd i timmar |
| dietaryHabits | TEXT | Kostvanor |
| degree | TEXT | Utbildningsnivå |
| suicidalThoughts | INTEGER | Självmordstankar (1/0) |
| workStudyHours | REAL | Timmar per dag |
| financialStress | INTEGER | Ekonomisk stress (1-5) |
| familyHistory | INTEGER | Familjehistorik (1/0) |
| depression | INTEGER | Depression (1/0) – målvariabel |

---

## 🔄 Datatransformationer

| Från | Till | Metod |
|------|------|-------|
| "Less than 5 hours" | 4.5 | Text → Numeriskt |
| "5-6 hours" | 5.5 | Text → Numeriskt |
| "7-8 hours" | 7.5 | Text → Numeriskt |
| "More than 8 hours" | 9.0 | Text → Numeriskt |
| "Yes" / "No" | 1 / 0 | Binär kodning |
| Kolumnnamn med mellanslag | camelCase | Standardisering |

---

## 🧪 API-endpoints

| Endpoint | Beskrivning |
|----------|-------------|
| GET /api/statistik | Snabbstatistik |
| GET /api/grundstatistik | Deskriptiv statistik |
| GET /api/depression/:kolumn | Depression per kategori |
| GET /api/korrelationer | Korrelationsmatris |
| GET /api/hypoteser | Hypotesprövningsresultat |
| GET /api/fordelning/:kolumn | Fördelningsdata |
| GET /api/spridning/:x/:y | Spridningsdiagramdata |

---



---

## 👨‍💻 Teknologier

- **Backend:** Node.js, Express, SQLite3
- **Frontend:** HTML5, CSS3, JavaScript (vanilla)
- **Visualisering:** Google Charts
- **Data:** CSV, SQLite

---





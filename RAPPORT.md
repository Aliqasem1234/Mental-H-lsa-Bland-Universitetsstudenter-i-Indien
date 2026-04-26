# Rapport: Mental Hälsa Bland Universitetsstudenter i Indien

## Statistisk Dataanalys 

---

## Sammanfattning

Denna rapport presenterar en omfattande statistisk analys av en enkätstudie om mental hälsa bland universitetsstudenter i Indien. Datasetet innehåller 27 901 observationer och 18 variabler. Analysen identifierar viktiga riskfaktorer för depression och ger rekommendationer för förebyggande åtgärder.

**Nyckelord:** Depression, mental hälsa, studenter, korrelationsanalys, hypotesprövning

---

## 1. Inledning

### 1.1 Bakgrund

Mental hälsa bland universitetsstudenter är ett växande globalt folkhälsoproblem. I Indien, där akademiskt tryck är särskilt högt, har depression och ångest blivit allt vanligare. Denna studie analyserar faktorer som påverkar studenters mentala välbefinnande.

### 1.2 Syfte

- Identifiera viktiga riskfaktorer för depression bland studenter
- Kvantifiera samband mellan livsstilsfaktorer och mental hälsa
- Ge evidensbaserade rekommendationer

### 1.3 Forskningsfrågor

1. Vilka faktorer är starkast kopplade till depression?
2. Finns det skillnader i depression mellan kön?
3. Hur påverkar sömn, kost och stress mental hälsa?

---

## 2. Metod

### 2.1 Datainsamling

Datasetet innehåller 27 901 svar från en enkätundersökning bland universitetsstudenter i Indien. Datan inkluderar demografiska variabler, livsstilsfaktorer och mentala hälsomått.

### 2.2 Databehandling

All data lagrades i en SQLite-databas med följande transformationer:

| Original | Transformerad | Beskrivning |
|----------|--------------|-------------|
| Sleep Duration (text) | sleepDuration (REAL) | "Less than 5 hours" → 4.5 timmar |
| Yes/No | 1/0 | Binära variabler kodades numeriskt |
| Kolumnnamn med mellanslag | camelCase | Renare databasschema |

### 2.3 Statistiska Metoder

- **Deskriptiv statistik:** Medelvärde, median, standardavvikelse
- **Korrelationsanalys:** Pearson-korrelation
- **Hypotesprövning:** Oberoende t-test (Welch's t-test)
- **Signifikansnivå:** α = 0.05

---

## 3. Resultat

### 3.1 Deskriptiv Statistik

| Variabel | Medelvärde | Median | Std-avvikelse | Min | Max |
|----------|-----------|--------|---------------|-----|-----|
| Ålder | 25.82 | 25 | 4.91 | 18 | 59 |
| Akademiskt tryck | 3.14 | 3 | 1.38 | 0 | 5 |
| CGPA | 7.66 | 7.77 | 1.47 | 0 | 10 |
| Studietillfredsställelse | 2.94 | 3 | 1.36 | 0 | 5 |
| Arbets-/studietimmar | 7.16 | 8 | 3.71 | 0 | 12 |
| Ekonomisk stress | 3.14 | 3 | 1.44 | 1 | 5 |

### 3.2 Depression per Kategori

#### Kön
- **Män:** 58.63% (9 115 av 15 547)
- **Kvinnor:** 58.45% (7 221 av 12 354)

#### Kostvanor
- **Ohälsosam kost:** 70.73% med depression
- **Måttlig kost:** 56.02% med depression
- **Hälsosam kost:** 45.39% med depression

### 3.3 Korrelationsanalys

| Variabel | Korrelation (r) | Tolkning | t-statistik |
|----------|----------------|----------|-------------|
| Akademiskt tryck | 0.4748 | Medelsvagt samband | 90.12 |
| Ekonomisk stress | 0.3636 | Medelsvagt samband | 65.19 |
| Arbets-/studietimmar | 0.2086 | Svagt samband | 35.62 |
| CGPA | 0.0222 | Försumbart samband | 3.71 |
| Studietillfredsställelse | -0.1680 | Svagt negativt samband | -28.46 |

### 3.4 Hypotesprövning

#### Test 1: Skillnad mellan kön
- **H0:** Ingen skillnad i depression mellan män och kvinnor
- **t-statistik:** -0.2997
- **p-värde:** 0.764
- **Slutsats:** Ej signifikant. Vi kan inte förkasta H0.

#### Test 2: Familjehistorik
- **H0:** Ingen skillnad baserat på familjehistorik
- **t-statistik:** -8.94
- **p-värde:** < 0.001
- **Slutsats:** Signifikant. Vi förkastar H0.

---

## 4. Diskussion

### 4.1 Viktiga Fynd

1. **Akademiskt tryck** är den starkaste prediktorn för depression (r = 0.47)
2. **Kostvanor** har stor betydelse – ohälsosam kost ökar risken avsevärt
3. **Familjehistorik** är signifikant kopplat till depression
4. **Kön** visar ingen signifikant skillnad i denna studie

### 4.2 Begränsningar

- Enkätdata kan ha självrapporteringsbias
- Korrelation visar inte kausalitet
- Tvärsnittsdesign begränsar tidsmässiga slutsatser

### 4.3 Rekommendationer

#### För Universitet:
- Implementera regelbundna hälsokontroller
- Erbjud kostnadsfri rådgivning
- Skapa stresshanteringsprogram

#### För Studenter:
- Prioritera tillräcklig sömn (7-8 timmar)
- Upprätthåll hälsosamma kostvanor
- Sök hjälp vid tidiga tecken på depression

---

## 5. Slutsats

Analysen visar att akademiskt tryck, ekonomisk stress och livsstilsfaktorer är viktiga prediktorer för depression bland universitetsstudenter i Indien. Trots att kön inte visade signifikant skillnad, är andra faktorer som kostvanor och familjehistorik starkt kopplade till mental hälsa. Dessa resultat understryker behovet av holistiska interventioner som adresserar både akademiska och livsstilsrelaterade faktorer.




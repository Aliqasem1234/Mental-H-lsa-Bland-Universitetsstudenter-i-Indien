/**
 * Express-server för webbapplikationen
 * Hanterar API-endpoints och serverar statiska filer
 */

const express = require('express');
const path = require('path');
const { skapaDatabas } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

/**
 * Hjälpfunktion för att köra SQL-frågor
 * @param {string} sql - SQL-fråga
 * @param {Array} params - Parametrar
 * @returns {Promise<Array>} - Resultatrader
 */
function körFråga(sql, params = []) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();
        db.all(sql, params, (fel, rader) => {
            db.close();
            if (fel) {
                reject(fel);
            } else {
                resolve(rader);
            }
        });
    });
}

/**
 * Hjälpfunktion för enkel rad
 */
function körEnkelFråga(sql, params = []) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();
        db.get(sql, params, (fel, rad) => {
            db.close();
            if (fel) {
                reject(fel);
            } else {
                resolve(rad);
            }
        });
    });
}

/* === API-ENDPOINTS === */

/**
 * GET /api/statistik
 * Returnerar snabbstatistik för hemsidan
 */
app.get('/api/statistik', async (req, res) => {
    try {
        const totalt = await körEnkelFråga('SELECT COUNT(*) as antal FROM studentData');
        const depression = await körEnkelFråga('SELECT AVG(depression) * 100 as frekvens FROM studentData');
        const alder = await körEnkelFråga('SELECT AVG(age) as medel FROM studentData');
        const sov = await körEnkelFråga('SELECT AVG(sleepDuration) as medel FROM studentData');

        res.json({
            totaltAntal: totalt.antal,
            depressionsfrekvens: parseFloat(depression.frekvens.toFixed(1)),
            medelAlder: parseFloat(alder.medel.toFixed(1)),
            medelSov: parseFloat(sov.medel.toFixed(1))
        });
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/grundstatistik
 * Returnerar grundstatistik för alla numeriska variabler
 */
app.get('/api/grundstatistik', async (req, res) => {
    try {
        const kolumner = [
            'age', 'academicPressure', 'workPressure', 'cgpa',
            'studySatisfaction', 'jobSatisfaction', 'sleepDuration',
            'workStudyHours', 'financialStress'
        ];

        const resultat = [];

        for (const kolumn of kolumner) {
            const stat = await körEnkelFråga(`
                SELECT 
                    COUNT(*) as antal,
                    AVG(${kolumn}) as medelvarde,
                    MIN(${kolumn}) as minimum,
                    MAX(${kolumn}) as maximum
                FROM studentData
                WHERE ${kolumn} IS NOT NULL
            `);

            // Beräkna median
            const medianRad = await körEnkelFråga(`
                SELECT ${kolumn} as varde
                FROM studentData
                WHERE ${kolumn} IS NOT NULL
                ORDER BY ${kolumn}
                LIMIT 1
                OFFSET (SELECT COUNT(*) / 2 FROM studentData WHERE ${kolumn} IS NOT NULL)
            `);

            // Beräkna standardavvikelse
            const stdRad = await körEnkelFråga(`
                SELECT 
                    SQRT(AVG((${kolumn} - (SELECT AVG(${kolumn}) FROM studentData)) * 
                              (${kolumn} - (SELECT AVG(${kolumn}) FROM studentData)))) as stdavvikelse
                FROM studentData
                WHERE ${kolumn} IS NOT NULL
            `);

            resultat.push({
                kolumn: kolumn,
                antal: stat.antal,
                medelvarde: parseFloat(stat.medelvarde?.toFixed(2)),
                median: parseFloat(medianRad?.varde?.toFixed(2)),
                standardavvikelse: parseFloat(stdRad?.stdavvikelse?.toFixed(2)),
                minimum: stat.minimum,
                maximum: stat.maximum
            });
        }

        res.json(resultat);
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/depression/:kolumn
 * Returnerar depression per kategori
 */
app.get('/api/depression/:kolumn', async (req, res) => {
    try {
        const kolumn = req.params.kolumn;

        // Validera kolumnnamn för att förhindra SQL-injektion
        const tillåtnaKolumner = ['gender', 'dietaryHabits', 'sleepDuration', 'academicPressure', 'familyHistory'];
        if (!tillåtnaKolumner.includes(kolumn)) {
            return res.status(400).json({ fel: 'Ogiltig kolumn' });
        }

        const data = await körFråga(`
            SELECT 
                ${kolumn} as kategori,
                COUNT(*) as totalt,
                SUM(depression) as medDepression,
                ROUND(AVG(depression) * 100, 2) as procentDepression
            FROM studentData
            WHERE ${kolumn} IS NOT NULL
            GROUP BY ${kolumn}
            ORDER BY procentDepression DESC
        `);

        res.json(data);
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/korrelationer
 * Returnerar korrelationsanalyser
 */
app.get('/api/korrelationer', async (req, res) => {
    try {
        const par = [
            ['sleepDuration', 'depression'],
            ['academicPressure', 'depression'],
            ['financialStress', 'depression'],
            ['workStudyHours', 'depression'],
            ['cgpa', 'depression'],
            ['studySatisfaction', 'depression']
        ];

        const resultat = [];

        for (const [k1, k2] of par) {
            const rad = await körEnkelFråga(`
                SELECT 
                    COUNT(*) as n,
                    AVG(${k1}) as medel1,
                    AVG(${k2}) as medel2,
                    AVG((${k1} - (SELECT AVG(${k1}) FROM studentData)) * 
                        (${k2} - (SELECT AVG(${k2}) FROM studentData))) as kovarians,
                    AVG((${k1} - (SELECT AVG(${k1}) FROM studentData)) * 
                        (${k1} - (SELECT AVG(${k1}) FROM studentData))) as var1,
                    AVG((${k2} - (SELECT AVG(${k2}) FROM studentData)) * 
                        (${k2} - (SELECT AVG(${k2}) FROM studentData))) as var2
                FROM studentData
                WHERE ${k1} IS NOT NULL AND ${k2} IS NOT NULL
            `);

            const korrelation = rad.kovarians / Math.sqrt(rad.var1 * rad.var2);
            const tStatistik = korrelation * Math.sqrt((rad.n - 2) / (1 - korrelation * korrelation));

            resultat.push({
                variabel1: k1,
                variabel2: k2,
                n: rad.n,
                korrelation: parseFloat(korrelation.toFixed(4)),
                tStatistik: parseFloat(tStatistik.toFixed(4)),
                tolkning: tolknaKorrelation(korrelation)
            });
        }

        res.json(resultat);
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/hypoteser
 * Returnerar hypotesprövningsresultat
 */
app.get('/api/hypoteser', async (req, res) => {
    try {
        const tester = ['gender', 'familyHistory'];
        const resultat = [];

        for (const kolumn of tester) {
            const grupper = await körFråga(`
                SELECT 
                    ${kolumn} as grupp,
                    COUNT(*) as n,
                    AVG(depression) as medelDepression,
                    AVG(depression * depression) - AVG(depression) * AVG(depression) as varians
                FROM studentData
                WHERE ${kolumn} IS NOT NULL
                GROUP BY ${kolumn}
            `);

            if (grupper.length === 2) {
                const g1 = grupper[0];
                const g2 = grupper[1];

                const medelDiff = g1.medelDepression - g2.medelDepression;
                const stdFel = Math.sqrt(g1.varians / g1.n + g2.varians / g2.n);
                const tStatistik = medelDiff / stdFel;

                const df = Math.floor(
                    Math.pow(g1.varians / g1.n + g2.varians / g2.n, 2) /
                    (Math.pow(g1.varians / g1.n, 2) / (g1.n - 1) +
                        Math.pow(g2.varians / g2.n, 2) / (g2.n - 1))
                );

                const pVarde = 2 * (1 - normalCDF(Math.abs(tStatistik)));

                resultat.push({
                    nollhypotes: `H0: Ingen skillnad i depression mellan ${g1.grupp} och ${g2.grupp}`,
                    grupp1: { namn: g1.grupp, medel: parseFloat(g1.medelDepression.toFixed(4)), n: g1.n },
                    grupp2: { namn: g2.grupp, medel: parseFloat(g2.medelDepression.toFixed(4)), n: g2.n },
                    tStatistik: parseFloat(tStatistik.toFixed(4)),
                    frihetsgrader: df,
                    pVarde: parseFloat(pVarde.toFixed(6)),
                    signifikans: pVarde < 0.05 ? 'Signifikant (p < 0.05)' : 'Ej signifikant (p >= 0.05)',
                    slutsats: pVarde < 0.05
                        ? 'Vi förkastar H0. Det finns statistiskt signifikant skillnad.'
                        : 'Vi kan inte förkasta H0. Ingen signifikant skillnad.'
                });
            }
        }

        res.json(resultat);
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/fordelning/:kolumn
 * Returnerar fördelning för histogram
 */
app.get('/api/fordelning/:kolumn', async (req, res) => {
    try {
        const kolumn = req.params.kolumn;

        if (kolumn === 'age') {
            // Skapa åldersgrupper
            const data = await körFråga(`
                SELECT 
                    CASE 
                        WHEN age < 20 THEN '18-19'
                        WHEN age < 22 THEN '20-21'
                        WHEN age < 24 THEN '22-23'
                        WHEN age < 26 THEN '24-25'
                        WHEN age < 28 THEN '26-27'
                        WHEN age < 30 THEN '28-29'
                        ELSE '30+'
                    END as grupp,
                    COUNT(*) as antal
                FROM studentData
                WHERE age IS NOT NULL
                GROUP BY grupp
                ORDER BY MIN(age)
            `);
            res.json(data);
        } else {
            res.status(400).json({ fel: 'Endast age stöds för närvarande' });
        }
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/**
 * GET /api/spridning/:x/:y
 * Returnerar data för spridningsdiagram
 */
app.get('/api/spridning/:x/:y', async (req, res) => {
    try {
        const x = req.params.x;
        const y = req.params.y;

        const tillåtna = ['sleepDuration', 'depression', 'academicPressure', 'cgpa'];
        if (!tillåtna.includes(x) || !tillåtna.includes(y)) {
            return res.status(400).json({ fel: 'Ogiltiga variabler' });
        }

        const data = await körFråga(`
            SELECT ${x} as x, ${y} as y
            FROM studentData
            WHERE ${x} IS NOT NULL AND ${y} IS NOT NULL
            LIMIT 5000
        `);

        res.json(data);
    } catch (fel) {
        res.status(500).json({ fel: fel.message });
    }
});

/* === HJÄLPFUNKTIONER === */

function tolknaKorrelation(r) {
    const absolutR = Math.abs(r);
    if (absolutR < 0.1) return 'Försumbart samband';
    if (absolutR < 0.3) return 'Svagt samband';
    if (absolutR < 0.5) return 'Medelsvagt samband';
    if (absolutR < 0.7) return 'Medelstarkt samband';
    if (absolutR < 0.9) return 'Starkt samband';
    return 'Mycket starkt samband';
}

function normalCDF(x) {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);

    const t = 1 / (1 + p * x);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return 0.5 * (1 + sign * y);
}

/* === STARTA SERVER === */

app.listen(PORT, () => {
    console.log(`Servern körs på http://localhost:${PORT}`);
    console.log('Tryck Ctrl+C för att stoppa servern');
});

module.exports = app;


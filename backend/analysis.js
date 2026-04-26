/**
 * Exploratorisk dataanalys (EDA) och statistisk analys
 * Beräknar medelvärde, median, standardavvikelse, korrelationer
 * Utför hypotesprövning
 */

const { skapaDatabas } = require('./database');

/**
 * Hämtar grundläggande statistik för en numerisk kolumn
 * @param {string} kolumn - Kolumnnamn
 * @returns {Promise<Object>} - Statistikobjekt
 */
function hämtaGrundstatistik(kolumn) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();

        const sql = `
            SELECT 
                COUNT(*) as antal,
                AVG(${kolumn}) as medelvarde,
                MIN(${kolumn}) as minimum,
                MAX(${kolumn}) as maximum
            FROM studentData
            WHERE ${kolumn} IS NOT NULL
        `;

        db.get(sql, [], (fel, rad) => {
            if (fel) {
                reject(fel);
                db.close();
                return;
            }

            // Beräkna median
            const medianSQL = `
                SELECT ${kolumn} as varde
                FROM studentData
                WHERE ${kolumn} IS NOT NULL
                ORDER BY ${kolumn}
                LIMIT 1
                OFFSET (SELECT COUNT(*) / 2 FROM studentData WHERE ${kolumn} IS NOT NULL)
            `;

            db.get(medianSQL, [], (fel2, medianRad) => {
                if (fel2) {
                    reject(fel2);
                    db.close();
                    return;
                }

                // Beräkna standardavvikelse
                const stdSQL = `
                    SELECT 
                        SQRT(AVG((${kolumn} - (SELECT AVG(${kolumn}) FROM studentData)) * 
                                  (${kolumn} - (SELECT AVG(${kolumn}) FROM studentData)))) as stdavvikelse
                    FROM studentData
                    WHERE ${kolumn} IS NOT NULL
                `;

                db.get(stdSQL, [], (fel3, stdRad) => {
                    db.close();
                    if (fel3) {
                        reject(fel3);
                        return;
                    }

                    resolve({
                        kolumn: kolumn,
                        antal: rad.antal,
                        medelvarde: parseFloat(rad.medelvarde?.toFixed(2)),
                        median: parseFloat(medianRad?.varde?.toFixed(2)),
                        standardavvikelse: parseFloat(stdRad?.stdavvikelse?.toFixed(2)),
                        minimum: rad.minimum,
                        maximum: rad.maximum
                    });
                });
            });
        });
    });
}

/**
 * Analyserar depression per kategori (t.ex. kön, kostvanor)
 * @param {string} kolumn - Kategorisk kolumn
 * @returns {Promise<Array>} - Array med resultat per kategori
 */
function depressionPerKategori(kolumn) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();

        const sql = `
            SELECT 
                ${kolumn} as kategori,
                COUNT(*) as totalt,
                SUM(depression) as medDepression,
                ROUND(AVG(depression) * 100, 2) as procentDepression
            FROM studentData
            WHERE ${kolumn} IS NOT NULL
            GROUP BY ${kolumn}
            ORDER BY procentDepression DESC
        `;

        db.all(sql, [], (fel, rader) => {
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
 * Korrelationsanalys mellan två variabler (Pearson)
 * @param {string} kolumn1 - Första variabeln
 * @param {string} kolumn2 - Andra variabeln
 * @returns {Promise<Object>} - Korrelationsresultat
 */
function beraknaKorrelation(kolumn1, kolumn2) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();

        const sql = `
            SELECT 
                COUNT(*) as n,
                AVG(${kolumn1}) as medel1,
                AVG(${kolumn2}) as medel2,
                AVG((${kolumn1} - (SELECT AVG(${kolumn1}) FROM studentData)) * 
                    (${kolumn2} - (SELECT AVG(${kolumn2}) FROM studentData))) as kovarians,
                AVG((${kolumn1} - (SELECT AVG(${kolumn1}) FROM studentData)) * 
                    (${kolumn1} - (SELECT AVG(${kolumn1}) FROM studentData))) as var1,
                AVG((${kolumn2} - (SELECT AVG(${kolumn2}) FROM studentData)) * 
                    (${kolumn2} - (SELECT AVG(${kolumn2}) FROM studentData))) as var2
            FROM studentData
            WHERE ${kolumn1} IS NOT NULL AND ${kolumn2} IS NOT NULL
        `;

        db.get(sql, [], (fel, rad) => {
            db.close();
            if (fel) {
                reject(fel);
                return;
            }

            const korrelation = rad.kovarians / Math.sqrt(rad.var1 * rad.var2);

            // T-test för korrelation
            const tStatistik = korrelation * Math.sqrt((rad.n - 2) / (1 - korrelation * korrelation));

            resolve({
                variabel1: kolumn1,
                variabel2: kolumn2,
                n: rad.n,
                korrelation: parseFloat(korrelation.toFixed(4)),
                tStatistik: parseFloat(tStatistik.toFixed(4)),
                tolkning: tolknaKorrelation(korrelation)
            });
        });
    });
}

/**
 * Tolkar korrelationsstyrka
 * @param {number} r - Korrelationskoefficient
 * @returns {string} - Tolkning på svenska
 */
function tolknaKorrelation(r) {
    const absolutR = Math.abs(r);
    if (absolutR < 0.1) return 'Försumbart samband';
    if (absolutR < 0.3) return 'Svagt samband';
    if (absolutR < 0.5) return 'Medelsvagt samband';
    if (absolutR < 0.7) return 'Medelstarkt samband';
    if (absolutR < 0.9) return 'Starkt samband';
    return 'Mycket starkt samband';
}

/**
 * Hypotesprövning: Är det signifikant skillnad i depression mellan grupper?
 * @param {string} kolumn - Kategorisk kolumn att jämföra
 * @returns {Promise<Object>} - Hypotesprövningsresultat
 */
function hypotesprövning(kolumn) {
    return new Promise((resolve, reject) => {
        const db = skapaDatabas();

        // Hämta medelvärde och standardavvikelse för varje grupp
        const sql = `
            SELECT 
                ${kolumn} as grupp,
                COUNT(*) as n,
                AVG(depression) as medelDepression,
                AVG(depression * depression) - AVG(depression) * AVG(depression) as varians
            FROM studentData
            WHERE ${kolumn} IS NOT NULL
            GROUP BY ${kolumn}
        `;

        db.all(sql, [], (fel, grupper) => {
            db.close();
            if (fel) {
                reject(fel);
                return;
            }

            if (grupper.length !== 2) {
                resolve({
                    meddelande: 'Hypotesprövning kräver exakt 2 grupper',
                    grupper: grupper.length
                });
                return;
            }

            const grupp1 = grupper[0];
            const grupp2 = grupper[1];

            // Oberoende t-test (Welch's t-test)
            const medelDiff = grupp1.medelDepression - grupp2.medelDepression;
            const stdFel = Math.sqrt(
                grupp1.varians / grupp1.n + grupp2.varians / grupp2.n
            );
            const tStatistik = medelDiff / stdFel;

            // Frihetsgrader (approximation)
            const df = Math.floor(
                Math.pow(grupp1.varians / grupp1.n + grupp2.varians / grupp2.n, 2) /
                (Math.pow(grupp1.varians / grupp1.n, 2) / (grupp1.n - 1) +
                    Math.pow(grupp2.varians / grupp2.n, 2) / (grupp2.n - 1))
            );

            // Approximativt p-värde (för stora stickprov)
            const pVarde = 2 * (1 - normalCDF(Math.abs(tStatistik)));

            resolve({
                nollhypotes: `H0: Det finns ingen skillnad i depression mellan ${grupp1.grupp} och ${grupp2.grupp}`,
                alternativHypotes: `H1: Det finns en signifikant skillnad i depression mellan grupperna`,
                grupp1: { namn: grupp1.grupp, medel: parseFloat(grupp1.medelDepression.toFixed(4)), n: grupp1.n },
                grupp2: { namn: grupp2.grupp, medel: parseFloat(grupp2.medelDepression.toFixed(4)), n: grupp2.n },
                tStatistik: parseFloat(tStatistik.toFixed(4)),
                frihetsgrader: df,
                pVarde: parseFloat(pVarde.toFixed(6)),
                signifikans: pVarde < 0.05 ? 'Signifikant (p < 0.05)' : 'Ej signifikant (p >= 0.05)',
                slutsats: pVarde < 0.05
                    ? 'Vi förkastar H0. Det finns statistiskt signifikant skillnad mellan grupperna.'
                    : 'Vi kan inte förkasta H0. Det finns inte tillräckligt med bevis för skillnad mellan grupperna.'
            });
        });
    });
}

/**
 * Approximativ normalfördelningsfunktion (CDF)
 * @param {number} x - Z-värde
 * @returns {number} - Kumulativ sannolikhet
 */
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

/**
 * Huvudanalys - kör alla analyser och returnerar resultat
 */
async function körAllaAnalyser() {
    console.log('=== STARTAR EXPLORATORISK DATAANALYS ===\n');

    const resultat = {
        grundstatistik: {},
        depressionPerKategori: {},
        korrelationer: [],
        hypotesprövningar: []
    };

    // 1. Grundstatistik för numeriska variabler
    console.log('1. Beräknar grundstatistik...');
    const numeriskaKolumner = [
        'age', 'academicPressure', 'workPressure', 'cgpa',
        'studySatisfaction', 'jobSatisfaction', 'sleepDuration',
        'workStudyHours', 'financialStress'
    ];

    for (const kolumn of numeriskaKolumner) {
        resultat.grundstatistik[kolumn] = await hämtaGrundstatistik(kolumn);
    }

    // 2. Depression per kategori
    console.log('2. Analyserar depression per kategori...');
    resultat.depressionPerKategori.gender = await depressionPerKategori('gender');
    resultat.depressionPerKategori.dietaryHabits = await depressionPerKategori('dietaryHabits');
    resultat.depressionPerKategori.sleepDuration = await depressionPerKategori('sleepDuration');

    // 3. Korrelationsanalyser
    console.log('3. Beräknar korrelationer...');
    const korrelationsPar = [
        ['sleepDuration', 'depression'],
        ['academicPressure', 'depression'],
        ['financialStress', 'depression'],
        ['workStudyHours', 'depression'],
        ['cgpa', 'depression'],
        ['studySatisfaction', 'depression']
    ];

    for (const [k1, k2] of korrelationsPar) {
        resultat.korrelationer.push(await beraknaKorrelation(k1, k2));
    }

    // 4. Hypotesprövning
    console.log('4. Utför hypotesprövning...');
    resultat.hypotesprövningar.push(await hypotesprövning('gender'));
    resultat.hypotesprövningar.push(await hypotesprövning('familyHistory'));

    console.log('\n=== ANALYS SLUTFÖRD ===');
    return resultat;
}

// Exportera alla funktioner
module.exports = {
    hämtaGrundstatistik,
    depressionPerKategori,
    beraknaKorrelation,
    hypotesprövning,
    körAllaAnalyser
};

// Kör analys om filen körs direkt
if (require.main === module) {
    körAllaAnalyser()
        .then(resultat => {
            console.log('\n=== RESULTAT ===');
            console.log(JSON.stringify(resultat, null, 2));
        })
        .catch(fel => {
            console.error('Fel vid analys:', fel);
        });
}


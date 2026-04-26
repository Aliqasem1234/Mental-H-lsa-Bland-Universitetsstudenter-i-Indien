/**
 * Modul för att importera CSV-data till SQLite-databasen
 * Inkluderar alla datatransformationer
 */

const fs = require('fs');
const csv = require('csv-parser');
const { skapaDatabas } = require('./database');

// Sökväg till CSV-filen
const csvSokvag = './data/student_depression_dataset.csv';

/**
 * Transformerar sömnlängd från text till numeriskt värde i timmar
 * "Less than 5 hours" -> 4.5 (genomsnittligt värde)
 * "5-6 hours" -> 5.5
 * "7-8 hours" -> 7.5
 * "More than 8 hours" -> 9
 * @param {string} sömnText - Textbaserad sömnlängd
 * @returns {number} - Sömnlängd i timmar
 */
function transformeraSömn(sömnText) {
    // Ta bort citationstecken och trimma
    const rensadText = sömnText?.replace(/['"]/g, '').trim() || '';

    const sömnMapping = {
        'Less than 5 hours': 4.5,
        '5-6 hours': 5.5,
        '7-8 hours': 7.5,
        'More than 8 hours': 9
    };
    return sömnMapping[rensadText] || null;
}

/**
 * Transformerar ja/nej-text till binärt värde
 * @param {string} text - "Yes" eller "No"
 * @returns {number} - 1 för Ja, 0 för Nej
 */
function transformeraJaNej(text) {
    if (text === 'Yes') return 1;
    if (text === 'No') return 0;
    return null;
}

/**
 * Transformerar ett helt objekt från CSV-format till databasformat
 * @param {Object} rad - Rådata från CSV
 * @returns {Object} - Transformerad data
 */
function transformeraRad(rad) {
    return {
        id: parseInt(rad.id),
        gender: rad.Gender,
        age: parseFloat(rad.Age),
        city: rad.City,
        profession: rad.Profession,
        academicPressure: parseInt(rad['Academic Pressure']),
        workPressure: parseInt(rad['Work Pressure']),
        cgpa: parseFloat(rad.CGPA),
        studySatisfaction: parseInt(rad['Study Satisfaction']),
        jobSatisfaction: parseInt(rad['Job Satisfaction']),
        sleepDuration: transformeraSömn(rad['Sleep Duration']),
        dietaryHabits: rad['Dietary Habits'],
        degree: rad.Degree,
        suicidalThoughts: transformeraJaNej(rad['Have you ever had suicidal thoughts ?']),
        workStudyHours: parseFloat(rad['Work/Study Hours']),
        financialStress: parseInt(rad['Financial Stress']),
        familyHistory: transformeraJaNej(rad['Family History of Mental Illness']),
        depression: parseInt(rad.Depression)
    };
}

/**
 * Huvudfunktion för att importera data från CSV till SQLite
 */
function importeraData() {
    const db = skapaDatabas();
    const rader = [];

    console.log('Läser CSV-fil...');

    fs.createReadStream(csvSokvag)
        .pipe(csv())
        .on('data', (rad) => {
            rader.push(transformeraRad(rad));
        })
        .on('end', () => {
            console.log(`Läste ${rader.length} rader från CSV.`);
            console.log('Börjar importera till databasen...');

            // Förbered INSERT-sats
            const insertSQL = `
                INSERT INTO studentData (
                    id, gender, age, city, profession,
                    academicPressure, workPressure, cgpa,
                    studySatisfaction, jobSatisfaction, sleepDuration,
                    dietaryHabits, degree, suicidalThoughts,
                    workStudyHours, financialStress, familyHistory, depression
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // Använd serialisering för att säkerställa ordning
            db.serialize(() => {
                const stmt = db.prepare(insertSQL);

                rader.forEach((rad, index) => {
                    stmt.run([
                        rad.id, rad.gender, rad.age, rad.city, rad.profession,
                        rad.academicPressure, rad.workPressure, rad.cgpa,
                        rad.studySatisfaction, rad.jobSatisfaction, rad.sleepDuration,
                        rad.dietaryHabits, rad.degree, rad.suicidalThoughts,
                        rad.workStudyHours, rad.financialStress, rad.familyHistory,
                        rad.depression
                    ], (fel) => {
                        if (fel) {
                            console.error(`Fel vid rad ${index + 1}:`, fel.message);
                        }
                    });
                });

                stmt.finalize((fel) => {
                    if (fel) {
                        console.error('Fel vid finalisering:', fel.message);
                    } else {
                        console.log('All data importerad framgångsrikt!');
                        console.log(`Totalt importerade rader: ${rader.length}`);
                    }
                    db.close();
                });
            });
        })
        .on('error', (fel) => {
            console.error('Fel vid läsning av CSV:', fel.message);
            db.close();
        });
}

// Kör importen om filen körs direkt
if (require.main === module) {
    importeraData();
}

module.exports = { importeraData, transformeraSömn, transformeraJaNej };

/**
 * Databasmodul för SQLite-anslutning
 * Hanterar skapande av tabeller och databasanslutning
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Sökväg till databasen
const dbPath = path.join(__dirname, '..', 'database', 'student.db');

/**
 * Skapar en ny databasanslutning
 * @returns {sqlite3.Database} SQLite-databasobjekt
 */
function skapaDatabas() {
    return new sqlite3.Database(dbPath, (fel) => {
        if (fel) {
            console.error('Fel vid anslutning till databas:', fel.message);
        } else {
            console.log('Ansluten till SQLite-databasen.');
        }
    });
}

/**
 * Skapar huvudtabellen för studentdata med camelCase-kolumnnamn
 
 */
function skapaTabell() {
    const db = skapaDatabas();

    // SQL för att skapa tabellen med rätt datatyper och camelCase
    const skapaTabellSQL = `
        -- Radera befintlig tabell om den finns (för att kunna återskapa)
        DROP TABLE IF EXISTS studentData;
        
        -- Skapa ny tabell för studenternas mentala hälsodata
        CREATE TABLE studentData (
            id INTEGER PRIMARY KEY,                    -- Unikt identifierare från CSV
            gender TEXT,                                -- Kön: Male/Female
            age REAL,                                   -- Ålder i år
            city TEXT,                                  -- Stad i Indien
            profession TEXT,                            -- Yrke/roll (t.ex. Student, Civil Engineer)
            academicPressure INTEGER,                   -- Akademiskt tryck: 1-5 skala
            workPressure INTEGER,                       -- Arbetsrelaterat tryck: 0-5 skala
            cgpa REAL,                                  -- CGPA-poäng: 0-10 skala
            studySatisfaction INTEGER,                  -- Studietillfredsställelse: 1-5 skala
            jobSatisfaction INTEGER,                    -- Jobbtillfredsställelse: 0-5 skala
            sleepDuration REAL,                         -- Sömnlängd i timmar (transformerad från text)
            dietaryHabits TEXT,                         -- Kostvanor: Healthy/Moderate/Unhealthy
            degree TEXT,                                -- Utbildningsnivå (t.ex. BSc, M.Tech)
            suicidalThoughts INTEGER,                   -- Självmordstankar: 1=Ja, 0=Nej
            workStudyHours REAL,                        -- Arbets-/studietimmar per dag
            financialStress INTEGER,                    -- Ekonomisk stress: 1-5 skala
            familyHistory INTEGER,                      -- Familjehistorik av psykisk ohälsa: 1=Ja, 0=Nej
            depression INTEGER                          -- Depression: 1=Ja, 0=Nej (målvariabel)
        );
    `;

    db.exec(skapaTabellSQL, (fel) => {
        if (fel) {
            console.error('Fel vid skapande av tabell:', fel.message);
        } else {
            console.log('Tabellen studentData skapades framgångsrikt.');
        }
        db.close();
    });
}

module.exports = { skapaDatabas, skapaTabell };

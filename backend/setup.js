/**
 * Setup-skript för att initiera databasen
 * Kör detta: node backend/setup.js
 */

const { skapaTabell } = require('./database');
const { importeraData } = require('./importData');

console.log('=== Initierar databasen ===');
console.log('Steg 1: Skapar tabell...');

// Vänta på att tabellen skapas, sedan importera data
setTimeout(() => {
    skapaTabell();
    console.log('Steg 2: Importerar data...');

    setTimeout(() => {
        importeraData();
    }, 500);
}, 100);

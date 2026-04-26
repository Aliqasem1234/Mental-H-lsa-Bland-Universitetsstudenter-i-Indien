/**
 * Huvudapplikationsfil för frontend
 * Hanterar datahämtning från API och rendering av diagram
 */

// API-bas-URL
const API_URL = '/api';

/**
 * Hämtar JSON-data från API
 * @param {string} endpoint - API-endpoint
 * @returns {Promise<Object>} - JSON-svar
 */
async function hamtaData(endpoint) {
    try {
        const svar = await fetch(`${API_URL}${endpoint}`);
        if (!svar.ok) {
            throw new Error(`HTTP-fel: ${svar.status}`);
        }
        return await svar.json();
    } catch (fel) {
        console.error('Fel vid hämtning av data:', fel);
        return null;
    }
}

/* === SNABBSTATISTIK (HEMSIDA) === */

/**
 * Laddar och visar snabbstatistik på hemsidan
 */
async function laddaSnabbstatistik() {
    const data = await hamtaData('/statistik');
    if (!data) return;

    // Uppdatera DOM-element
    const totaltElement = document.getElementById('totaltAntal');
    const depressionElement = document.getElementById('depressionsfrekvens');
    const alderElement = document.getElementById('medelAlder');
    const sovElement = document.getElementById('medelSov');

    if (totaltElement) totaltElement.textContent = data.totaltAntal?.toLocaleString('sv-SE') || '-';
    if (depressionElement) depressionElement.textContent = data.depressionsfrekvens ? `${data.depressionsfrekvens}%` : '-';
    if (alderElement) alderElement.textContent = data.medelAlder ? `${data.medelAlder} år` : '-';
    if (sovElement) sovElement.textContent = data.medelSov ? `${data.medelSov} h` : '-';
}

/* === GRUNDSTATISTIK (ANALYSSIDA) === */

/**
 * Laddar och visar grundstatistik i tabell
 */
async function laddaGrundstatistik() {
    const data = await hamtaData('/grundstatistik');
    if (!data) return;

    const tbody = document.querySelector('#grundstatistikTabell tbody');
    if (!tbody) return;

    tbody.innerHTML = data.map(stat => `
        <tr>
            <td><strong>${oversattVariabel(stat.kolumn)}</strong></td>
            <td>${stat.antal?.toLocaleString('sv-SE')}</td>
            <td>${stat.medelvarde}</td>
            <td>${stat.median}</td>
            <td>${stat.standardavvikelse}</td>
            <td>${stat.minimum}</td>
            <td>${stat.maximum}</td>
        </tr>
    `).join('');
}

/**
 * Laddar depression per kategori
 */
async function laddaDepressionPerKategori() {
    const genderData = await hamtaData('/depression/gender');
    const dietData = await hamtaData('/depression/dietaryHabits');
    const sleepData = await hamtaData('/depression/sleepDuration');

    fyllTabell('genderTabell', genderData, 'kategori');
    fyllTabell('dietTabell', dietData, 'kategori');
    fyllTabell('sleepTabell', sleepData, 'kategori');
}

/**
 * Fyller en tabell med data
 */
function fyllTabell(tabellId, data, kolumnNyckel) {
    const tbody = document.querySelector(`#${tabellId} tbody`);
    if (!tbody || !data) return;

    tbody.innerHTML = data.map(rad => `
        <tr>
            <td>${rad[kolumnNyckel]}</td>
            <td>${rad.totalt?.toLocaleString('sv-SE')}</td>
            <td>${rad.medDepression?.toLocaleString('sv-SE')}</td>
            <td><strong>${rad.procentDepression}%</strong></td>
        </tr>
    `).join('');
}

/**
 * Laddar korrelationsdata
 */
async function laddaKorrelationer() {
    const data = await hamtaData('/korrelationer');
    if (!data) return;

    const tbody = document.querySelector('#korrelationTabell tbody');
    if (!tbody) return;

    tbody.innerHTML = data.map(korr => `
        <tr>
            <td>${oversattVariabel(korr.variabel1)}</td>
            <td>${oversattVariabel(korr.variabel2)}</td>
            <td><strong>${korr.korrelation}</strong></td>
            <td>${korr.tolkning}</td>
            <td>${korr.tStatistik}</td>
        </tr>
    `).join('');
}

/**
 * Laddar hypotesprövningsresultat
 */
async function laddaHypotesprövning() {
    const data = await hamtaData('/hypoteser');
    if (!data) return;

    const container = document.getElementById('hypotesResultat');
    if (!container) return;

    container.innerHTML = data.map(hyp => `
        <div class="sammanfattning-box">
            <h4>Test: ${hyp.grupp1?.namn} vs ${hyp.grupp2?.namn}</h4>
            <p><strong>Nollhypotes (H0):</strong> ${hyp.nollhypotes}</p>
            <p><strong>t-statistik:</strong> ${hyp.tStatistik} | <strong>p-värde:</strong> ${hyp.pVarde}</p>
            <p><strong>Resultat:</strong> <span style="color: ${hyp.pVarde < 0.05 ? 'var(--farlig)' : 'var(--accent)'}">${hyp.signifikans}</span></p>
            <p><em>${hyp.slutsats}</em></p>
        </div>
    `).join('');
}

/* === VISUALISERINGAR === */

/**
 * Ritar alla diagram på visualiseringssidan
 */
async function ritaAllaDiagram() {
    // Hämta all nödvändig data
    const [genderData, dietData, sleepData, ageData, corrData] = await Promise.all([
        hamtaData('/depression/gender'),
        hamtaData('/depression/dietaryHabits'),
        hamtaData('/depression/sleepDuration'),
        hamtaData('/fordelning/age'),
        hamtaData('/korrelationer')
    ]);

    // Rita diagram med felhantering så ett fel inte stoppar övriga
    try {
        if (genderData) ritaStapelDiagram('genderChart', 'Depression per Kön (%)', genderData, 'kategori', 'procentDepression');
    } catch (e) { console.error('Fel vid ritning av genderChart:', e); }

    try {
        if (dietData) ritaStapelDiagram('dietChart', 'Depression per Kostvanor (%)', dietData, 'kategori', 'procentDepression');
    } catch (e) { console.error('Fel vid ritning av dietChart:', e); }

    try {
        if (sleepData) ritaStapelDiagram('sleepChart', 'Depression per Sömnlängd (%)', sleepData, 'kategori', 'procentDepression');
    } catch (e) { console.error('Fel vid ritning av sleepChart:', e); }

    try {
        if (ageData) ritaHistogram('ageChart', 'Åldersfördelning', ageData);
    } catch (e) { console.error('Fel vid ritning av ageChart:', e); }

    try {
        if (corrData) ritaKorrelationsHeatmap('correlationChart', corrData);
    } catch (e) { console.error('Fel vid ritning av correlationChart:', e); }

    // Tryck vs depression
    try {
        const pressureData = await hamtaData('/depression/academicPressure');
        if (pressureData) ritaStapelDiagram('pressureChart', 'Depression per Akademiskt Tryck (%)', pressureData, 'kategori', 'procentDepression');
    } catch (e) { console.error('Fel vid ritning av pressureChart:', e); }
}

/**
 * Skapar ett stapeldiagram med Google Charts
 */
function ritaStapelDiagram(elementId, titel, data, etikettNyckel, vardeNyckel) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const chartData = new google.visualization.DataTable();
    chartData.addColumn('string', 'Kategori');
    chartData.addColumn('number', 'Andel med depression (%)');
    chartData.addColumn({ type: 'string', role: 'style' });

    const farger = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    data.forEach((rad, index) => {
        chartData.addRow([
            String(rad[etikettNyckel]),
            parseFloat(rad[vardeNyckel]),
            farger[index % farger.length]
        ]);
    });

    const options = {
        title: titel,
        titleTextStyle: { fontSize: 16, bold: true },
        hAxis: { title: 'Kategori' },
        vAxis: { title: 'Andel (%)', minValue: 0, maxValue: 100 },
        legend: { position: 'none' },
        chartArea: { width: '70%', height: '70%' }
    };

    const chart = new google.visualization.ColumnChart(element);
    chart.draw(chartData, options);
}

/**
 * Skapar ett histogram
 */
function ritaHistogram(elementId, titel, data) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const chartData = new google.visualization.DataTable();
    chartData.addColumn('string', 'Åldersgrupp');
    chartData.addColumn('number', 'Antal studenter');

    data.forEach(rad => {
        chartData.addRow([rad.grupp, rad.antal]);
    });

    const options = {
        title: titel,
        titleTextStyle: { fontSize: 16, bold: true },
        hAxis: { title: 'Åldersgrupp' },
        vAxis: { title: 'Antal' },
        legend: { position: 'none' },
        colors: ['#2563eb']
    };

    const chart = new google.visualization.ColumnChart(element);
    chart.draw(chartData, options);
}

/**
 * Skapar en korrelationsheatmap (nu som horisontellt stapeldiagram)
 */
function ritaKorrelationsHeatmap(elementId, data) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const chartData = new google.visualization.DataTable();
    chartData.addColumn('string', 'Variabel');
    chartData.addColumn('number', 'Korrelation');
    chartData.addColumn({ type: 'string', role: 'style' });
    chartData.addColumn({ type: 'string', role: 'tooltip' });

    data.forEach(korr => {
        const korrelationsVarde = parseFloat(korr.korrelation);
        /* Välj färg baserat på korrelationsriktning: rött för negativ, grönt för positiv */
        const farg = korrelationsVarde >= 0 ? '#ef4444' : '#10b981';
        chartData.addRow([
            oversattVariabel(korr.variabel1),
            korrelationsVarde,
            farg,
            oversattVariabel(korr.variabel1) + ' vs Depression: r = ' + korr.korrelation + ' - ' + korr.tolkning
        ]);
    });

    const options = {
        title: 'Korrelationer med Depression',
        titleTextStyle: { fontSize: 16, bold: true },
        hAxis: { title: 'Korrelationskoefficient (r)', minValue: -1, maxValue: 1 },
        vAxis: { title: 'Variabel' },
        legend: { position: 'none' },
        chartArea: { width: '70%', height: '70%' }
    };

    const chart = new google.visualization.BarChart(element);
    chart.draw(chartData, options);
}

/* === SLUTSATSER === */

/**
 * Laddar data till slutsatssidan
 */
async function laddaSlutsatser() {
    const corrData = await hamtaData('/korrelationer');
    const hypData = await hamtaData('/hypoteser');

    // Fyll korrelationssammanfattning
    const corrList = document.getElementById('korrelationsSammanfattning');
    if (corrList && corrData) {
        corrList.innerHTML = corrData.map(korr => `
            <li><strong>${oversattVariabel(korr.variabel1)}:</strong> r = ${korr.korrelation} (${korr.tolkning})</li>
        `).join('');
    }

    // Fyll hypotesammanfattning
    const hypList = document.getElementById('hypotesSammanfattning');
    if (hypList && hypData) {
        hypList.innerHTML = hypData.map(hyp => `
            <li><strong>${hyp.grupp1?.namn} vs ${hyp.grupp2?.namn}:</strong> ${hyp.signifikans} (p = ${hyp.pVarde})</li>
        `).join('');
    }
}

/* === HJÄLPFUNKTIONER === */

/**
 * Översätter variabelnamn till svenska
 */
function oversattVariabel(namn) {
    const oversattningar = {
        'age': 'Ålder',
        'gender': 'Kön',
        'academicPressure': 'Akademiskt tryck',
        'workPressure': 'Arbetstryck',
        'cgpa': 'CGPA',
        'studySatisfaction': 'Studietillfredsställelse',
        'jobSatisfaction': 'Jobbtillfredsställelse',
        'sleepDuration': 'Sömnlängd',
        'dietaryHabits': 'Kostvanor',
        'suicidalThoughts': 'Självmordstankar',
        'workStudyHours': 'Arbets-/studietimmar',
        'financialStress': 'Ekonomisk stress',
        'familyHistory': 'Familjehistorik',
        'depression': 'Depression'
    };
    return oversattningar[namn] || namn;
}

// Exportera funktioner för användning i HTML
window.laddaSnabbstatistik = laddaSnabbstatistik;
window.laddaGrundstatistik = laddaGrundstatistik;
window.laddaDepressionPerKategori = laddaDepressionPerKategori;
window.laddaKorrelationer = laddaKorrelationer;
window.laddaHypotesprövning = laddaHypotesprövning;
window.ritaAllaDiagram = ritaAllaDiagram;
window.laddaSlutsatser = laddaSlutsatser;


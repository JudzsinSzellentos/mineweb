document.addEventListener('DOMContentLoaded', () => {
  // --- DOM elemek ---
  const timetableContainer = document.getElementById('timetable');
  const factBox = document.getElementById('factBox');
  const searchInput = document.getElementById('stopInput');
  const searchButton = document.getElementById('searchButton');
  const searchResultsContainer = document.getElementById('searchResults');

  let timetableData = null;

  // Ikonok a járat típusokhoz
  const vehicleIcons = {
    busz: '🚍',
    villamos: '🚃',
    hév: '🚆'
  };

  /**
   * Egy tömbnyi percet alakít át formázott stringgé.
   * Pl. [5, 20, 45] -> "Minden óra: :05, :20, :45"
   * @param {number[]} minutesArray A percek tömbje.
   * @returns {string} A formázott string.
   */
  function formatClockfaceSchedule(minutesArray) {
    if (!minutesArray || minutesArray.length === 0) return 'Nincs adat';

    const formattedMinutes = minutesArray
      .sort((a, b) => a - b) // Sorbarendezi a perceket
      .map(minute => String(minute).padStart(2, '0')) // Két számjegyűvé alakítja (pl. 5 -> "05")
      .join(', :');
    
    return `Minden óra: :${formattedMinutes}`;
  }


  // --- Adatok betöltése ---
  async function loadData() {
    try {
      const response = await fetch('menetrend.json');
      if (!response.ok) throw new Error('A hálózati válasz nem volt rendben.');
      timetableData = await response.json();
      
      displayFullTimetable(timetableData.jaratok);
      displayRandomFact(timetableData.erdekessegek);
    } catch (error) {
      console.error('Hiba a menetrend betöltése közben:', error);
      timetableContainer.innerHTML = '<p class="error">Nem sikerült betölteni a menetrendet. Kérjük, próbálja újra később.</p>';
    }
  }

  // --- Megjelenítő funkciók ---

  function displayFullTimetable(lines) {
    if (!lines || lines.length === 0) {
      timetableContainer.innerHTML = '<p>Nincs megjeleníthető menetrend.</p>';
      return;
    }
    
    const html = lines.map(line => `
      <details class="line-details">
        <summary>
          <span class="vehicle-icon">${vehicleIcons[line.tipus] || '➡️'}</span>
          <strong>${line.szam}. ${line.tipus}</strong>
        </summary>
        <div class="line-content card">
          ${line.iranyok.map(direction => `
            <div class="direction-table">
              <h4>Irány: ${direction.celallomas}</h4>
              <table class="results-table">
                <thead>
                  <tr>
                    <th>Megálló</th>
                    <th>Indulási idők</th>
                  </tr>
                </thead>
                <tbody>
                  ${direction.megallok.map(stop => `
                    <tr>
                      <td>${stop.nev}</td>
                      <td>${formatClockfaceSchedule(stop.indulasok_percenkent)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `).join('')}
        </div>
      </details>
    `).join('');
    
    timetableContainer.innerHTML = html;
  }
  
  function displayRandomFact(facts) {
    if (!facts || facts.length === 0) return;
    const randomIndex = Math.floor(Math.random() * facts.length);
    factBox.textContent = facts[randomIndex];
  }

  function displaySearchResults(results) {
    searchResultsContainer.hidden = false;
    if (results.length === 0) {
      searchResultsContainer.innerHTML = '<p>Nincs találat a keresett megállóra.</p>';
      return;
    }

    const tableHTML = `
      <table class="results-table">
        <thead>
          <tr>
            <th>Járat</th>
            <th>Megálló</th>
            <th>Célállomás</th>
            <th>Indulási idők</th>
          </tr>
        </thead>
        <tbody>
          ${results.map(f => `
            <tr>
              <td>${vehicleIcons[f.tipus] || ''} ${f.jarat}</td>
              <td>${f.megallo}</td>
              <td>${f.celallomas}</td>
              <td>${f.indulasok}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
    
    searchResultsContainer.innerHTML = tableHTML;
  }


  // --- Logikai funkciók ---
  
  function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      searchResultsContainer.hidden = true;
      return;
    }
    if (!timetableData) return;
    
    const found = [];
    timetableData.jaratok.forEach(line => {
      line.iranyok.forEach(direction => {
        direction.megallok.forEach(stop => {
          if (stop.nev.toLowerCase().includes(query)) {
            found.push({
              jarat: `${line.szam}. (${line.tipus})`,
              tipus: line.tipus,
              megallo: stop.nev,
              celallomas: direction.celallomas,
              indulasok: formatClockfaceSchedule(stop.indulasok_percenkent) // Itt is a formázott stringet használjuk
            });
          }
        });
      });
    });
    
    displaySearchResults(found);
  }

  // --- Eseménykezelők ---
  searchButton.addEventListener('click', performSearch);
  searchInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
      performSearch();
    }
  });

  // --- Indítás ---
  loadData();
});
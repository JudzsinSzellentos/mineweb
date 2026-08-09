document.addEventListener('DOMContentLoaded', () => {
    const jaratokContainer = document.getElementById('jaratok-container');
    const iranyContainer = document.getElementById('irany-container');
    const menetrendContainer = document.getElementById('menetrend-container');
    
    let menetrendData = {};

    // 1. Menetrend adatok betöltése
    fetch('menetrend.json')
        // Először szövegként kérjük le, hogy garantáltan megmaradjon a sorrend
        .then(response => response.text())
        .then(text => {
            // Ezen a ponton a 'text' egy string, ami a JSON fájl teljes tartalmát
            // tartalmazza, az eredeti sorrendben.

            // 2. Kinyerjük a járatok kulcsait a helyes sorrendben egy reguláris kifejezéssel
            // Ez megkeresi az összes olyan szövegrészt, ami idézőjelek között van,
            // és egy kettőspont, majd egy nyitó kapcsos zárójel követ.
            const regex = /"([^"]+)":\s*{/g;
            const orderedKeys = [];
            let match;
            while ((match = regex.exec(text)) !== null) {
                orderedKeys.push(match[1]);
            }

            // 3. Most, hogy megvan a helyes sorrend, a szöveget átalakítjuk
            // egy használható JavaScript objektummá.
            menetrendData = JSON.parse(text);

            // 4. A járat gombokat már a kinyert, helyes sorrendű lista alapján hozzuk létre
            displayBusRoutes(orderedKeys);
        })
        .catch(error => console.error('Hiba a menetrend betöltése közben:', error));

    // A járat gombok megjelenítése a kapott (és helyes sorrendű) kulcsok alapján
    function displayBusRoutes(keys) {
        jaratokContainer.innerHTML = ''; // Előző gombok törlése
        keys.forEach(key => {
            const button = document.createElement('button');
            button.className = 'jarat-gomb';
            button.textContent = key; // A kulcs (pl. "1", "2A") lesz a gomb szövege
            button.addEventListener('click', () => {
                displayDirections(key);
            });
            jaratokContainer.appendChild(button);
        });
    }

    // Irányválasztó gombok megjelenítése a kiválasztott járathoz
    function displayDirections(jaratId) {
        iranyContainer.innerHTML = '';
        menetrendContainer.innerHTML = ''; // Táblázat törlése
        
        const directions = Object.keys(menetrendData[jaratId].directions);
        directions.forEach(direction => {
            const button = document.createElement('button');
            button.className = 'jarat-gomb';
            button.textContent = direction;
            button.addEventListener('click', () => {
                displayTimetable(jaratId, direction);
            });
            iranyContainer.appendChild(button);
        });
    }

    // Menetrend táblázat megjelenítése
    function displayTimetable(jaratId, direction) {
        menetrendContainer.innerHTML = ''; // Előző táblázat törlése
        const schedule = menetrendData[jaratId].directions[direction];

        const title = document.createElement('h2');
        title.textContent = `${jaratId} járat ebben az irányban: ${direction}`;

        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Megálló</th>
                    <th>Indulási idő</th>
                </tr>
            </thead>
            <tbody>
                ${schedule.map(item => `
                    <tr>
                        <td>${item.stop}</td>
                        <td>${item.time}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;

        menetrendContainer.appendChild(title);
        menetrendContainer.appendChild(table);
    }
});

function autoDeleteByText(text) {
  const observer = new MutationObserver(mutations => {
    document.querySelectorAll("*").forEach(el => {
      if (el.textContent.trim() === text) {
        el.remove();
      }
    });
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
}
autoDeleteByText("directions");

/* Zeigt eine lesbare Meldung, falls das Spiel gar nicht erst startet */
addEventListener('error',()=>{if(!window.spiel)document.getElementById('text').textContent='Das Spiel konnte nicht starten. Bitte die Seite neu laden oder einen aktuellen Browser verwenden.'},true);

# Atlante delle Trasubbie

Mappa del SIR B22 Torrente Trasubbie (IT51A0103). Associazione di Tutela Ambientale delle Trasubbie e del Trasubbino.

La prima versione è in preparazione nel ramo `atlante-sir`. I riferimenti agli atti sono distinti dalle geometrie indicative e dalle evidenze di esecuzione.

## Sviluppo
Eseguire `npm ci` e `npm start` con Node e Python 3. Aprire http://localhost:8000. Vercel esegue `npm run build` e serve la cartella public. Il build copia Leaflet e prepara le icone Lucide con le relative licenze.

## Dati
- public/atti.json raccoglie una scheda per intervento. Usare un id univoco, anni degli atti, tipo, comune, fase, riferimenti, descrizione, stato VIncA e chiavi presenti in fonti.json. I filtri si aggiornano dalle schede. Per nuovi anni aggiornare anche le opzioni in app.js.
- luoghi usa B (Bellaria), T (Trasubbie), R (Trasubbino), P (strada di Pian d’Orneta) o un array vuoto per le schede senza geometria. Nuovi siti richiedono coordinate e nome in app.js. Le posizioni sono indicative. Per un nuovo stato aggiungere il colore alla legenda.
- sir, acque, strade, incendi e istituti provengono dall’Atlante ATA 2026. Geometrie WGS84 semplificate, archivio SIR 27/11/2026. Il file campioni usa le 45 misure NDVI di luglio 2022–2026 con campioni in ordine cronologico.
- rilievo.json contiene la base ombreggiata calcolata su Mapzen Terrain Tiles (AWS Open Data, Terrarium z11) e limiti sudovest/nordest. https://registry.opendata.aws/terrain-tiles/
- Le ortofoto sono visualizzate dal WMS GeoScopio. Il cambio di sfondo mantiene centro e scala, salvo lo zoom minimo per la consultazione delle ortofoto.

## Aziende agricole
public/agricole.json distingue i terreni ATA dalle attività puntuali OSM (estratto Toscana download.openstreetmap.fr, ODbL). I punti riportano i link agli oggetti di origine. Fascia esplorativa di 1200 m, deduplicazione per attività. Copertura parziale.

## Anteprima del sito ATA
Pagine statiche in public. La home usa il montaggio panoramico di 36 secondi con foto e riprese di Serena Stelitano. Il build ricompone i segmenti in film/ nel file public/media/torrente-v2.mp4. Audio opzionale dalla precedente ripresa del 16 maggio 2026. Immagine di copertina 20260516_161308.jpg. La scheda Biodiversità usa Trasubbie_Potamon.png. Identificazione a livello di genere. Santolina illustrativa. Il rilievo comprende curve indicative ogni 20 m derivate dalle stesse tessere Mapzen, su griglia geografica. Licenze tipografiche OFL in public/media.

# 3D Studio Engine

Motore proprietario per la creazione di animazioni e cinematiche 3D originali con Three.js.

## Obiettivo

Costruire una piccola infrastruttura riutilizzabile per produrre scene 3D, personaggi, animazioni, movimenti di camera e video verticali. Il progetto deve rimanere leggero e semplice da gestire: la produzione creativa e la scrittura del codice sono assistite da ChatGPT; GitHub conserva il progetto e le sue versioni.

## Stato

**Fase attuale: Prototype 01 — scena 3D base.**

Il prototipo include:
- una scena 3D originale e leggera;
- un ambiente stilizzato costruito con geometrie procedurali;
- un personaggio di prova con animazione deterministica;
- un movimento di camera cinematografico;
- controlli per riprodurre, mettere in pausa e scorrere la timeline;
- `window.renderAt(seconds)` per richiedere un fotogramma preciso.

## Aprire il prototipo

Il progetto è una pagina web statica e usa Three.js 0.160.0 tramite CDN e import map. Non richiede di installare Three.js sul PC.

La pagina va aperta tramite un hosting web o un server locale che supporti i moduli JavaScript; l'apertura diretta come file `file://` può essere bloccata dal browser. Il collegamento a Vercel verrà configurato in una fase successiva.

## Struttura

- `index.html` — pagina del prototipo e interfaccia di controllo.
- `src/main.js` — scena, ambiente, personaggio, camera e timeline.
- `docs/ROADMAP.md` — fasi di sviluppo del motore.

## Principi del progetto

1. Originalità: creare personaggi, ambientazioni e storie originali, senza copiare asset o sequenze riconoscibili di altri creator.
2. Riutilizzabilità: costruire componenti che possano essere riutilizzati tra più video.
3. Controllo: la stessa richiesta di tempo deve produrre lo stesso stato della scena.
4. Qualità prima della quantità: acquisire e controllare fotogrammi prima dell'esportazione.
5. Prestazioni: partire da scene leggere e aumentare la complessità solo quando serve.
6. Semplicità operativa: evitare installazioni e passaggi manuali non necessari.

## Prossimo obiettivo

Verificare il prototipo nel browser e poi separare il codice in moduli riutilizzabili: mondo, personaggi, camera, luci, timeline e controllo qualità.

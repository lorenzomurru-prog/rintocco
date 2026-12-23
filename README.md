# Janas

Un platform d'atmosfera per browser, ispirato all'umore di *Ori and the Blind Forest* ma con un mondo suo: grandi campane mute da risvegliare, boschi fatati con le domus de janas e una notte d'inverno legata alle tradizioni della Sardegna.

JavaScript e Canvas 2D, senza librerie né build. Grafica, musica ed effetti sono generati dal codice; solo i caratteri tipografici arrivano da Google Fonts.

## Giocare

Online: https://lorenzomurru-prog.github.io/rintocco/

Dal telefono si può installare come app e giocare senza rete: su Android con il pulsante «Installa l'app» nella schermata iniziale, su iPhone da Safari con Condividi e poi «Aggiungi alla schermata Home».

In locale:

Apri `index.html` nel browser, oppure avvia un piccolo server nella cartella:

```bash
python3 -m http.server 8000
```

## Mondi

Si scelgono da una mappa della Sardegna: ogni mondo completato riaccende la sua zona e apre la tappa successiva.

| | |
|---|---|
| **Le grandi campane** | il primo viaggio, con quattro campane da risvegliare |
| **Il bosco delle janas** | notte di lucciole; i funghi luminosi fanno rimbalzare e nel finale il Silenzio ti insegue |
| **La sughereta d'oro** | mattino tra querce da sughero e cascate; le foglie reggono solo un attimo |
| **Il lago della luna** | glicini sull'acqua; i semi di luna ridanno scatto e doppio salto |
| **La notte dei fuochi** | inverno tra i nuraghi, in coppia con il grande Mamuthone |

## Personaggi

| | Mossa |
|---|---|
| **Eco** | si aggrappa alle pareti, scia-ponte più duratura |
| **Jana** | fluttua e plana a lungo, corre un po' più piano |
| **Mamuthone** | carica più lunga; da terra i campanacci scacciano i Silenzi vicini; doppio salto più basso |
| **Issohadore** | laccio: dondola agli anelli e tira a sé il grande Mamuthone; non ha la scia-ponte |

Nella zona «La notte dei fuochi» il personaggio scelto fa coppia con il **grande Mamuthone**, che spezza i muri, resiste al vento e suona i campanacci.

## Comandi

| Azione | Tasti |
|---|---|
| Muoversi | frecce, A D |
| Saltare, planare | Spazio (tieni premuto) |
| Scatto, carica | X, Maiusc |
| Scia-ponte, laccio, campanacci | ↓, S |
| Cambiare personaggio | Q, Tab |
| Pausa | Esc |

Funziona anche con gamepad e comandi a schermo su telefono.

## File

- `sim.js`: livelli e fisica, senza accesso alla pagina (si può simulare in Node)
- `forest.js`: paesaggi dei boschi fatati
- `art.js`: disegno procedurale
- `map.js`: mappa dell'isola e racconto
- `sw.js`, `manifest.json`: installazione e gioco senza rete
- `audio.js`: suoni e musica sintetizzati
- `main.js`: ciclo di gioco, comandi, interfaccia

## Nota

Maschere e costumi sono una stilizzazione, non una riproduzione fedele dei Mamuthones e degli Issohadores di Mamoiada.

## Licenza

[MIT](LICENSE)

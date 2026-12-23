# Rintocco

Un platform d'atmosfera per browser, ispirato all'umore di *Ori and the Blind Forest* ma con un mondo suo: grandi campane mute da risvegliare e una notte d'inverno legata alle tradizioni della Sardegna.

JavaScript e Canvas 2D, senza librerie né build. Grafica, musica ed effetti sono generati dal codice; solo i caratteri tipografici arrivano da Google Fonts.

## Giocare

Apri `index.html` nel browser, oppure avvia un piccolo server nella cartella:

```bash
python3 -m http.server 8000
```

## Personaggi

| | Mossa |
|---|---|
| **Eco** | si aggrappa alle pareti, scia-ponte più duratura |
| **Jana** | fluttua e plana a lungo, corre un po' più piano |
| **Cavallino della Giara** | galoppo e scatto lungo, doppio salto più basso |
| **Issohadore** | laccio: dondola agli anelli e tira a sé il Mamuthone; non ha la scia-ponte |

Nella zona «La notte dei fuochi» il personaggio scelto fa coppia con il **Mamuthone**, che spezza i muri, resiste al vento e suona i campanacci.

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
- `art.js`: disegno procedurale
- `audio.js`: suoni e musica sintetizzati
- `main.js`: ciclo di gioco, comandi, interfaccia

## Nota

Maschere e costumi sono una stilizzazione, non una riproduzione fedele dei Mamuthones e degli Issohadores di Mamoiada.

## Licenza

[MIT](LICENSE)

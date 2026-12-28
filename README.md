# Janas

Un platform d'atmosfera per browser, ispirato all'umore di *Ori and the Blind Forest* ma con un mondo suo: grandi campane mute da risvegliare sulla costa di Bosa, boschi fatati con le domus de janas e una notte d'inverno legata alle tradizioni della Sardegna.

JavaScript e Canvas 2D, senza librerie né build. Grafica, musica ed effetti sono generati dal codice, tranne i cinque brani dei mondi, che sono file audio; i caratteri tipografici arrivano da Google Fonts.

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
| **Le grandi campane** | dieci livelli sulla costa di Bosa tra tamburi, launeddas giganti, funi e grifoni; nel finale il grande viaggio delle quattro campane |
| **Il bosco delle janas** | dieci livelli tra tronchi, liane e alberi cavi; nel finale il Silenzio ti insegue |
| **La sughereta d'oro** | dieci livelli tra zattere, mulini, raggi di sole e cascate, anche in groppa a un cinghiale |
| **Il lago della luna** | dieci livelli tra barche di giunchi, maree, bolle e un pozzo sacro, anche in volo su un fenicottero |
| **La notte dei fuochi** | dieci livelli tra neve, ghiaccio, falò e campanacci; nel finale si gioca in coppia con il grande Mamuthone |

### I livelli delle grandi campane

Il primo rintocco, Le pietre che cantano, L'onda, Le launeddas giganti, Sul filo, Il volo del grifone, Dove tace la voce, Il campanile, Il concerto, Le quattro campane.

È il mondo da cui si comincia: si parte con il solo salto e in fondo ad alcuni livelli si ritrova una voce (doppio salto, scatto, planata, scia-ponte o laccio). Tutto funziona con il suono. I tamburi lanciano più in alto a ogni colpo di fila; le pietre chiare e scure si danno il cambio a ogni salto; il gong manda un'onda che accende le pietre al suo passaggio; le canne delle launeddas soffiano a tempo; alle funi della festa ci si aggrappa per scivolare; i grifoni, che sulle scogliere tra Bosa e Alghero vivono davvero, portano in volo finché hanno fiato. Dentro le bolle di Silenzio le voci tacciono e resta il solo salto, a meno di suonare il gong. Il decimo livello è il primo viaggio del gioco: chi aveva una partita salvata la riprende da lì.

### I livelli del bosco delle janas

La soglia, Il tronco secco, Le liane, L'albero cavo, Il ruscello, La tela, I fiori che ascoltano, La casa delle janas, Le radici, Il cuore del bosco.

Con il bosco si gioca: i tronchi appesi ondeggiano e quelli sull'acqua vanno e vengono, un tronco secco colpito con lo scatto cade e diventa un ponte, dalle liane ci si lancia, le ragnatele si strappano, negli alberi cavi si entra e si sale, i fiori-lanterna accendono per qualche secondo i funghi a mensola su cui passare.

### I livelli della sughereta d'oro

Foglie d'oro, Zattere di sughero, La corrente, Il mulino, I raggi, La quercia cava, Il cinghiale, Vento tra i rami, La cascata, Il sole riparte.

Qui quasi tutto si muove: il sughero affonda piano sotto il peso, i tronchi seguono la corrente fino alla cascata, le pale del mulino portano in alto, i raggi di sole reggono finché restano accesi, le pecore lanciano verso l'alto e il cinghiale, una volta in groppa, parte al galoppo e travolge quello che trova.

### I livelli del lago della luna

La riva, Is fassonis, I muggini, Le bolle, La marea, I giunchi, Il pozzo sacro, Il volo del fenicottero, La luna piena, Il risveglio.

Is fassonis sono le barche di giunchi degli stagni di Oristano: vanno dalla parte in cui ti sporgi e, lasciate sole, tornano a riva. I muggini saltano fuori dall'acqua e ci si rimbalza sopra; le bolle portano in alto finché non si preme Salto; l'acqua sale e scende con la luna; i giunchi si piegano sotto il peso e poi lanciano. Il pozzo sacro si ispira a quello di Santa Cristina: dentro è buio e la luce della luna, dove cade, regge chi ci salta sopra.

### I livelli della notte dei fuochi

La prima neve, La brace, La discesa, I ghiaccioli, I falò spenti, I campanacci, La sfilata, La fuga sui tetti, La grande notte, Il grande falò.

A Mamoiada i Mamuthones escono la prima volta a gennaio, per i fuochi di Sant'Antonio. Qui la brace presa da un fuoco si porta in mano per qualche secondo: scioglie i muri di ghiaccio e accende le pire, e l'aria calda porta su chi plana. Sul ghiaccio si scivola, lungo le discese di neve si prende velocità, i ghiaccioli tremano e poi cadono, le lastre grandi restano a galla. I campanacci dondolano come altalene e sulle spalle dei giganti in sfilata si attraversano le spine.

## Personaggi

| | Mossa |
|---|---|
| **Muflone** | si aggrappa alle pareti, scia-ponte più duratura |
| **Jana** | fluttua e plana a lungo, corre un po' più piano |
| **Mamuthone** | carica più lunga; da terra i campanacci scacciano i Silenzi vicini; doppio salto più basso |
| **Issohadore** | laccio: dondola agli anelli e tira a sé il grande Mamuthone; non ha la scia-ponte |

Nell'ultimo livello della notte dei fuochi il personaggio scelto fa coppia con il **grande Mamuthone**, che spezza i muri, resiste al vento e suona i campanacci.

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

- `sim.js`: mondi e fisica, senza accesso alla pagina (si può simulare in Node)
- `levels.js`: i livelli dei mondi, scritti come elenchi di blocchi e oggetti
- `living.js`: tronchi, liane, alberi cavi, acqua e altre cose con cui si gioca
- `sughereta.js`: zattere, mulini, raggi di sole, cascate, pecore e cinghiale
- `lago.js`: foglie di loto, barche di giunchi, muggini, bolle, giunchi, fenicotteri e pozzo sacro
- `mamoiada.js`: neve, ghiaccio, bracieri, pire, campanacci e giganti in sfilata
- `bosa.js`: paese e mare di Bosa, tamburi, pietre sonore, gong, launeddas, funi, grifoni e campanile
- `forest.js`: paesaggi dei boschi fatati, della costa e del paese innevato
- `art.js`: disegno procedurale
- `map.js`: mappa dell'isola e racconto
- `sw.js`, `manifest.json`: installazione e gioco senza rete
- `audio.js`: suoni e musica sintetizzati, e i brani dei mondi che si ripetono senza stacchi
- `bosa.mp3`, `janas.mp3`, `sughereta.mp3`, `lago.mp3`, `fuochi.mp3`: la musica dei cinque mondi, generata con l'intelligenza artificiale (ElevenLabs Music)
- `main.js`: ciclo di gioco, comandi, interfaccia

## Nota

Maschere e costumi sono una stilizzazione, non una riproduzione fedele dei Mamuthones e degli Issohadores di Mamoiada.

## Licenza

[MIT](LICENSE) per il codice e la grafica. I brani (i file `.mp3`) sono esclusi: vedi [LICENZA-MUSICA.md](LICENZA-MUSICA.md).

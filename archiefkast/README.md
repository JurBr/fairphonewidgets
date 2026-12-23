# Archiefkast

Een doorzichtige archiefkast voor het startscherm van een Fairphone, gemaakt als widget voor de Claude app op Android. Je plakt of deelt een link, kiest met een toetsenblok een categorie, en de link komt in je eigen Google Sheet terecht.

* `widget.js`: de code van de kast.
* `widget.json`: de naam en instellingen van de widget.
* `bos_achter_kast.jpg`: het stukje achtergrond dat achter de kast ligt.

Zo gebruik je hem zelf:

1. Maak een Google Sheet en kies Extra, Nieuw formulier maken. Geef het formulier één vraag met het type Kort antwoord en publiceer het voor iedereen met de link.
2. Vul bovenaan in `widget.js` bij `FORM` het adres en het vraagnummer van je formulier in, en bij `SHEET` het adres van je blad.
3. Maak in je blad een tabblad per categorie. Elk logo onder Aan de slag opent zo een tabblad: zet in `tab` de nummers die achter `gid=` in het adres van jouw tabbladen staan.
4. Pas `PHOTO` aan voor je eigen achtergrond.

Zet het adres van je eigen formulier en blad niet in een openbare repository: wie het formulier kent, kan er regels aan toevoegen.

Verplaats of hernoem `bos_achter_kast.jpg` niet, want de widget laadt de foto via deze repository.

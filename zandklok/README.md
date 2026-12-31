# Zandklok

Een klok voor het startscherm van een Fairphone, gemaakt als widget voor de Claude app op Android. De klok lijkt doorzichtig, omdat hij precies het stukje achtergrond toont dat erachter ligt.

* `widget.js`: de code van de klok.
* `widget.json`: de naam en instellingen van de widget.
* `bos_achter_klok.jpg`: het stukje achtergrond dat achter de klok ligt.

De foto en de plek van de klok horen bij één telefoon en één achtergrond. Voor een andere achtergrond pas je bovenaan in `widget.js` `PHOTO`, `PLACE` en `PX` aan.

Verplaats of hernoem `bos_achter_klok.jpg` niet, want de widget laadt de foto via deze repository.

De twee plaatjes `kleine_klokken_onder.png` en `kleine_klokken_boven.png` horen bij de lange versie van de widget, met twee kleine klokken eronder. Verplaats of hernoem ze niet.

# FinWay dans Expo Go

Cette app ouvre la version web de FinWay (dossier `../web`) dans Expo Go, avec toutes les fonctions.

## Lancer

1. Double-cliquez sur `lancer-expo-go.bat` (la première fois, l'installation prend quelques minutes).
2. Scannez le QR code qui s'affiche : avec l'appareil photo sur iPhone, avec Expo Go sur Android.

Le mode tunnel marche même sur un Wi-Fi partagé ou si le téléphone est en 4G.

## Données

- Si le téléphone joint le PC (XAMPP démarré, même Wi-Fi, adresse de `app.json` → `expo.extra.webUrl`), l'app ouvre `http://<PC>/finway/` et enregistre dans MySQL.
- Sinon, elle ouvre la copie de l'application rangée dans l'app : tout marche, mais les données restent dans le téléphone.

Après une modification de `web/index.html`, relancez simplement le .bat : la copie est mise à jour.

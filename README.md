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

## Lancer avec Docker

Docker démarre le serveur de développement Expo en mode tunnel. Scannez le QR code affiché dans les logs avec Expo Go ; le téléphone et l'ordinateur n'ont pas besoin d'être sur le même réseau.

```sh
docker build -t finway-expo-go .
docker run --rm -it -p 8081:8081 finway-expo-go
```

Pour utiliser un serveur XAMPP/backend accessible depuis le conteneur, passez son URL avec `FINWAY_URL` :

```sh
docker run --rm -it -p 8081:8081 -e FINWAY_URL=http://<adresse-du-backend>/finway/ finway-expo-go
```

Cette image lance Expo Go pour le développement ; elle ne construit pas une application mobile autonome.

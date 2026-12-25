import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import FINWAY_HTML from './finway-html';

/**
 * FinWay dans Expo Go.
 * 1. Si le PC (XAMPP) répond sur le même Wi-Fi, l'app ouvre http://<PC>/finway/ : données enregistrées dans MySQL.
 * 2. Sinon, elle ouvre la copie de l'application rangée dans l'app : tout marche, mais les données restent dans le téléphone.
 * L'adresse du PC est trouvée toute seule au lancement (app.config.js) ; app.json garde une adresse de secours.
 */

/**
 * Dans une WebView, la page n'est pas « sécurisée » (http ou HTML local) : le navigateur refuse alors la position GPS.
 * On remplace donc navigator.geolocation par un pont vers expo-location, qui demande la permission à l'iPhone.
 */
const GEO_BRIDGE = `
(function () {
  var cbs = {}, n = 0;
  function ask(ok, ko, opts) {
    var id = ++n; cbs[id] = { ok: ok, ko: ko };
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'geo', id: id, high: !!(opts && opts.enableHighAccuracy) }));
  }
  window.__rnGeoReply = function (id, res) {
    var c = cbs[id]; delete cbs[id]; if (!c) return;
    if (res.ok) c.ok && c.ok({ coords: res.coords, timestamp: res.timestamp });
    else c.ko && c.ko({ code: res.code, message: res.message, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
  };
  var geo = { getCurrentPosition: ask, watchPosition: function (ok, ko, o) { ask(ok, ko, o); return 0; }, clearWatch: function () {} };
  try { Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true }); }
  catch (e) { try { navigator.geolocation.getCurrentPosition = ask; } catch (e2) {} }
})();
true;
`;

function candidates() {
  const list = [];
  // adresses du PC trouvées au lancement d'Expo (app.config.js), puis celle d'app.json
  for (const u of Constants.expoConfig?.extra?.webUrls ?? []) list.push(u);
  const fromConfig = Constants.expoConfig?.extra?.webUrl;
  if (fromConfig) list.push(fromConfig);
  // en mode LAN, l'adresse du serveur Expo est celle du PC
  const host = (Constants.expoConfig?.hostUri ?? '').split(':')[0];
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) list.push(`http://${host}/finway/`);
  return [...new Set(list)];
}

async function reachable(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 2500);
  try {
    const res = await fetch(`${url}api/finway.php?action=ping`, { signal: ctl.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

export default function App() {
  const [source, setSource] = useState(null);
  const [mode, setMode] = useState(null);
  const web = useRef(null);
  // fond de la zone de l'heure et de la batterie : même couleur que la page, pas de barre noire
  const bg = useColorScheme() === 'dark' ? '#16181a' : '#efece4';

  useEffect(() => {
    (async () => {
      // on essaie toutes les adresses en même temps : la première qui répond gagne
      const list = candidates();
      const found = await new Promise((done) => {
        let left = list.length;
        if (!left) return done(null);
        for (const url of list) reachable(url).then((ok) => { if (ok) done(url); else if (--left === 0) done(null); });
      });
      // ?v=… : toujours la dernière version de la page, jamais une copie gardée en cache
      if (found) { setSource({ uri: `${found}?v=${Date.now()}` }); setMode('pc'); return; }
      setSource({ html: FINWAY_HTML, baseUrl: 'https://finway.local/' }); setMode('local');
    })();
  }, []);


  async function onMessage(e) {
    let msg; try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (msg.type !== 'geo') return;
    const reply = (res) => web.current?.injectJavaScript(`window.__rnGeoReply(${msg.id}, ${JSON.stringify(res)}); true;`);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return reply({ ok: false, code: 1, message: 'permission refusée' });
      const pos = await Location.getCurrentPositionAsync({ accuracy: msg.high ? Location.Accuracy.High : Location.Accuracy.Balanced });
      const c = pos.coords;
      reply({ ok: true, timestamp: pos.timestamp, coords: { latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy ?? 30, altitude: c.altitude, altitudeAccuracy: c.altitudeAccuracy, heading: c.heading, speed: c.speed } });
    } catch (err) {
      reply({ ok: false, code: 2, message: String(err?.message ?? err) });
    }
  }

  if (!source) {
    return (
      <View style={styles.wait}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#7FE0B9" />
        <Text style={styles.waitTx}>FinWay se connecte au PC…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar style="auto" />
      <WebView
        ref={web}
        source={source}
        cacheEnabled={false}
        cacheMode="LOAD_NO_CACHE"
        injectedJavaScriptBeforeContentLoaded={GEO_BRIDGE}
        injectedJavaScriptBeforeContentLoadedForMainFrameOnly
        onMessage={onMessage}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        mixedContentMode="always"
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scalesPageToFit={false}
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
        style={styles.web}
        onError={() => { if (mode === 'pc') { setSource({ html: FINWAY_HTML, baseUrl: 'https://finway.local/' }); setMode('local'); } }}
      />
      {mode === 'local' ? <Text style={styles.badge}>Hors ligne : données dans le téléphone</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // la page commence sous l'heure et la batterie : sinon iOS garde pour lui les touches en haut de l'écran
  root: { flex: 1, paddingTop: Constants.statusBarHeight },
  web: { flex: 1, backgroundColor: 'transparent' },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#14171a', gap: 14 },
  waitTx: { color: '#e9e6dc', fontSize: 15 },
  badge: { position: 'absolute', bottom: 6, alignSelf: 'center', fontSize: 11, color: '#fff', backgroundColor: 'rgba(0,0,0,.55)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
});

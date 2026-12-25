// Trouve tout seul l'adresse du PC sur le réseau (Wi-Fi de l'école, partage de connexion...)
// au lancement d'Expo, pour que le téléphone joigne XAMPP sans rien régler à la main.
const os = require('os');

function pcAddresses() {
  const skip = /vethernet|virtualbox|vmware|docker|wsl|hyper-v|loopback|bluetooth|tailscale|zerotier/i;
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    if (skip.test(name)) continue;
    for (const a of list ?? []) {
      if (a.family !== 'IPv4' && a.family !== 4) continue;
      if (a.internal || a.address.startsWith('169.254.')) continue;
      // Wi-Fi d'abord
      out[/wi-?fi|wlan|sans fil|wireless/i.test(name) ? 'unshift' : 'push'](a.address);
    }
  }
  return out;
}

module.exports = ({ config }) => {
  const urls = pcAddresses().map((ip) => `http://${ip}/finway/`);
  if (process.env.FINWAY_URL) urls.unshift(process.env.FINWAY_URL);
  if (urls.length) console.log(`\n  FinWay : backend XAMPP cherché sur ${urls.join(' , ')}\n`);
  return { ...config, extra: { ...config.extra, webUrl: urls[0] ?? config.extra?.webUrl, webUrls: urls } };
};

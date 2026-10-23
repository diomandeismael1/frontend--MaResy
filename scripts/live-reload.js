// scripts/live-reload.js
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, '../capacitor.config.json');

function getLocalIp() {
  const nets = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(nets)) {
    // Éviter les interfaces virtuelles (WSL, Docker, loopback)
    const lower = name.toLowerCase();
    if (lower.includes('loopback') || lower.includes('vethernet') || lower.includes('default switch')) {
      continue;
    }
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254')) {
        candidates.push({ name, address: net.address });
      }
    }
  }

  // Préférer Wi-Fi ou Ethernet standard
  const preferred = candidates.find((c) => {
    const l = c.name.toLowerCase();
    return l.includes('wi-fi') || l.includes('wlan') || l.includes('ethernet');
  });

  return (preferred || candidates[0])?.address || 'localhost';
}

const action = process.argv[2] || 'status';

if (!fs.existsSync(configPath)) {
  console.error('❌ Fichier capacitor.config.json introuvable.');
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
if (!config.server) {
  config.server = { androidScheme: 'https', cleartext: true };
}

if (action === 'on') {
  const ip = process.argv[3] || getLocalIp();
  const port = process.env.VITE_PORT || '5173';
  const url = `http://${ip}:${port}`;

  config.server.url = url;
  config.server.cleartext = true;

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  console.log(`\n⚡ [Live Reload ACTIVÉ]`);
  console.log(`📡 URL configurée : ${url}`);
  console.log(`📲 Copie de la configuration vers le projet Android...`);

  try {
    execSync('npx cap copy android', { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });
    console.log(`\n✅ Configuration synchronisée !`);
    console.log(`👉 1. Lancez votre serveur avec : npm run dev`);
    console.log(`👉 2. Assurez-vous que votre téléphone est sur le MÊME réseau Wi-Fi (${ip})`);
    console.log(`   (Ou si branché en USB, vous pouvez faire : adb reverse tcp:5173 tcp:5173)`);
    console.log(`👉 3. Lancez l'app sur Android (flèche ▶️ dans Android Studio). Vos modifications se rechargeront instantanément !\n`);
  } catch (err) {
    console.error(`⚠️ Erreur lors de cap copy :`, err.message);
  }
} else if (action === 'off') {
  delete config.server.url;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');

  console.log(`\n📦 [Live Reload DÉSACTIVÉ]`);
  console.log(`📱 L'application Android utilisera à nouveau les fichiers statiques de production (dist/).`);

  try {
    execSync('npx cap copy android', { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });
    console.log(`✅ Configuration restaurée avec succès !\n`);
  } catch (err) {
    console.error(`⚠️ Erreur lors de cap copy :`, err.message);
  }
} else {
  console.log(`\nStatut actuel de capacitor.config.json :`);
  if (config.server?.url) {
    console.log(`⚡ Mode Live Reload : ACTIF -> ${config.server.url}`);
    console.log(`Pour désactiver et repasser en mode bundle autonome : npm run cap:live:off`);
  } else {
    console.log(`📦 Mode Bundle Statique (dist/) : ACTIF`);
    console.log(`Pour activer le Live Reload sur votre téléphone : npm run cap:live:on`);
  }
}

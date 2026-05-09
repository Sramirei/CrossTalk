// Carga .env y lo expone bajo expo.extra para Constants.expoConfig.extra
const fs   = require('fs');
const path = require('path');

function loadEnv() {
  const out = {};
  const envPath = path.resolve(__dirname, '.env');
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const env = { ...loadEnv(), ...process.env };

module.exports = {
  expo: {
    name: 'CrossTalk',
    slug: 'crosstalk',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'dark',
    ios:     { supportsTablet: true, bundleIdentifier: 'com.crosstalk.app' },
    android: { package: 'com.crosstalk.app' },
    web:     { bundler: 'metro' },
    extra: {
      SUPABASE_URL:             env.SUPABASE_URL || '',
      SUPABASE_ANON_KEY:        env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || '',
      SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || '',
      APP_NAME:                 env.APP_NAME || 'CrossTalk',
    },
  },
};

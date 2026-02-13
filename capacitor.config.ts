import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.perex.app',
  appName: 'PerEx',
  webDir: 'public',
  server: {
    // This URL points to the host machine's localhost from the Android emulator
    url: 'http://10.0.2.2:3000',
    cleartext: true
  }
};

export default config;

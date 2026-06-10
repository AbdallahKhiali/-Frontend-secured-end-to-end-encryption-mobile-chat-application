// IMPORTANT : le polyfill crypto doit être chargé en tout premier,
// avant que libsodium ne soit utilisé (génération de clés / nonces).
import './src/crypto/polyfill';

import { registerRootComponent } from 'expo';
import App from './src/App';

// Point d'entrée Expo — enregistre le composant racine.
registerRootComponent(App);

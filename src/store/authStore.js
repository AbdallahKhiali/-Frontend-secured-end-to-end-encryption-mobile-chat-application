import { create } from 'zustand';
import { saveItem, getItem, deleteItem } from '../utils/secureStore';

const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const USER_KEY = 'user';

/**
 * État d'authentification global (Zustand).
 * status: 'loading' | 'authenticated' | 'unauthenticated'
 * Les tokens sont persistés dans le stockage sécurisé du device.
 */
export const useAuthStore = create((set, get) => ({
  status: 'loading',
  user: null,
  accessToken: null,
  refreshToken: null,

  /** Restaure la session au démarrage de l'app. */
  loadSession: async () => {
    try {
      const [accessToken, refreshToken, userRaw] = await Promise.all([
        getItem(ACCESS_KEY),
        getItem(REFRESH_KEY),
        getItem(USER_KEY),
      ]);

      if (accessToken && refreshToken) {
        set({
          status: 'authenticated',
          accessToken,
          refreshToken,
          user: userRaw ? JSON.parse(userRaw) : null,
        });
      } else {
        set({ status: 'unauthenticated' });
      }
    } catch (_err) {
      set({ status: 'unauthenticated' });
    }
  },

  /** Enregistre une session (après login/register) et persiste les tokens. */
  setSession: async ({ user, accessToken, refreshToken }) => {
    await Promise.all([
      saveItem(ACCESS_KEY, accessToken),
      saveItem(REFRESH_KEY, refreshToken),
      saveItem(USER_KEY, JSON.stringify(user)),
    ]);
    set({ status: 'authenticated', user, accessToken, refreshToken });
  },

  /** Met à jour uniquement les tokens (après un refresh). */
  updateTokens: async ({ accessToken, refreshToken }) => {
    await Promise.all([
      saveItem(ACCESS_KEY, accessToken),
      saveItem(REFRESH_KEY, refreshToken),
    ]);
    set({ accessToken, refreshToken });
  },

  /** Efface la session (logout). */
  clearSession: async () => {
    await Promise.all([
      deleteItem(ACCESS_KEY),
      deleteItem(REFRESH_KEY),
      deleteItem(USER_KEY),
    ]);
    set({ status: 'unauthenticated', user: null, accessToken: null, refreshToken: null });
  },

  /** Accès au refresh token courant (utilisé par l'intercepteur axios). */
  getRefreshToken: () => get().refreshToken,
}));

import { useMutation } from '@tanstack/react-query';

import { loginApi, registerApi, logoutApi } from '../api/auth.api';
import { useAuthStore } from '../store/authStore';

/**
 * Extrait un message d'erreur lisible depuis une erreur axios
 * (enveloppe backend { data, error } -> error.message).
 */
function getErrorMessage(err, fallback) {
  return err?.response?.data?.error?.message || err?.message || fallback;
}

/** Mutations d'authentification + accès à l'état de session. */
export function useAuth() {
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const getRefreshToken = useAuthStore((s) => s.getRefreshToken);
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);

  const loginMutation = useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => setSession(data),
  });

  const registerMutation = useMutation({
    mutationFn: registerApi,
    onSuccess: (data) => setSession(data),
  });

  const logout = async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) await logoutApi(refreshToken);
    } catch (_err) {
      // On déconnecte localement même si l'appel réseau échoue.
    } finally {
      await clearSession();
    }
  };

  return {
    user,
    status,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    loginError: loginMutation.error ? getErrorMessage(loginMutation.error, 'Échec de la connexion') : null,
    registerError: registerMutation.error
      ? getErrorMessage(registerMutation.error, "Échec de l'inscription")
      : null,
  };
}

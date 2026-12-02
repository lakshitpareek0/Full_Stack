import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../lib/authApi';
import { useAuthStore } from '../stores/authStore';

export function useRestoreSession() {
  const setUser = useAuthStore((state) => state.setUser);
  // Restore session on application mount
  const { data: sessionUser } = useQuery({
    queryKey: ['auth-session'],
    queryFn: async () => {
      try {
        return await authApi.getMe();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (sessionUser !== undefined) setUser(sessionUser);
  }, [sessionUser, setUser]);
}

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, setUser, logout: clearStore } = useAuthStore();

  // Login Mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (newUser) => {
      await queryClient.cancelQueries({ queryKey: ['auth-session'] });
      setUser(newUser);
      queryClient.setQueryData(['auth-session'], newUser);
    },
  });

  // Register Mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: async (newUser) => {
      await queryClient.cancelQueries({ queryKey: ['auth-session'] });
      setUser(newUser);
      queryClient.setQueryData(['auth-session'], newUser);
    },
  });

  // Logout Mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      navigate('/login', { replace: true, state: null });
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth-session' });
      clearStore();
      queryClient.setQueryData(['auth-session'], null);
    },
  });

  return {
    user,
    isAuthenticated,
    isLoading,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
  };
};

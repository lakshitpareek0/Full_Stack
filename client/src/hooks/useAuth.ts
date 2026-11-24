import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../lib/authApi';
import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, setUser, logout: clearStore } = useAuthStore();

  // Restore session on application mount
  const { data: sessionUser, isError, isLoading: isSessionLoading } = useQuery({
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
    if (!isSessionLoading) {
      if (sessionUser) {
        setUser(sessionUser);
      } else if (isError) {
        setUser(null);
      }
    }
  }, [sessionUser, isSessionLoading, isError, setUser]);

  // Login Mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (newUser) => {
      setUser(newUser);
      queryClient.setQueryData(['auth-session'], newUser);
    },
  });

  // Register Mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (newUser) => {
      setUser(newUser);
      queryClient.setQueryData(['auth-session'], newUser);
    },
  });

  // Logout Mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearStore();
      queryClient.setQueryData(['auth-session'], null);
      queryClient.clear();
    },
  });

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || isSessionLoading,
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

import { useInternetIdentity } from './useInternetIdentity';
import { useIsAdmin, useCallerUserProfile } from './useQueries';
import { useQueryClient } from '@tanstack/react-query';

export function useAuth() {
  const { identity, login, clear, loginStatus, isInitializing, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const principalId = identity?.getPrincipal().toString() ?? null;

  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched
  } = useCallerUserProfile();

  const logout = async () => {
    await clear();
    queryClient.clear();
  };

  // Show profile setup only when authenticated, profile fetch is done, and no profile exists
  const showProfileSetup =
    isAuthenticated && !profileLoading && profileFetched && userProfile === null;

  return {
    isAuthenticated,
    identity,
    principalId,
    isAdmin: isAdmin ?? false,
    isAdminLoading,
    userProfile: userProfile ?? null,
    profileLoading,
    profileFetched,
    showProfileSetup,
    login,
    logout,
    loginStatus,
    isInitializing,
    isLoggingIn
  };
}

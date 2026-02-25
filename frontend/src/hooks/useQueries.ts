import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { AttendanceMethod, AttendanceRecord, Profile, UserRole } from '../backend';
import { useInternetIdentity } from './useInternetIdentity';

// ─── Local Profile Storage (keyed by principal) ───────────────────────────────
// Since the backend doesn't expose getCallerUserProfile/saveCallerUserProfile,
// we store the display name in localStorage keyed by principal ID.

const PROFILE_STORAGE_KEY = 'mess_attend_profiles';

function loadStoredProfiles(): Record<string, Profile> {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredProfile(principalId: string, profile: Profile): void {
  try {
    const profiles = loadStoredProfiles();
    profiles[principalId] = profile;
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // ignore storage errors
  }
}

function getStoredProfile(principalId: string): Profile | null {
  const profiles = loadStoredProfiles();
  return profiles[principalId] ?? null;
}

// ─── Auth / Profile ──────────────────────────────────────────────────────────

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ['callerRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000
  });
}

export function useCallerUserProfile() {
  const { identity } = useInternetIdentity();
  const { actor, isFetching: actorFetching } = useActor();
  const principalId = identity?.getPrincipal().toString() ?? null;

  const query = useQuery<Profile | null>({
    queryKey: ['currentUserProfile', principalId],
    queryFn: async () => {
      if (!principalId) return null;
      return getStoredProfile(principalId);
    },
    enabled: !!actor && !actorFetching && !!principalId,
    retry: false
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched
  };
}

export function useSaveCallerUserProfile() {
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: Profile) => {
      const principalId = identity?.getPrincipal().toString();
      if (!principalId) throw new Error('Not authenticated');
      saveStoredProfile(principalId, profile);
    },
    onSuccess: () => {
      const principalId = identity?.getPrincipal().toString();
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile', principalId] });
    }
  });
}

// ─── User Stats ───────────────────────────────────────────────────────────────

export function useUserStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserStats();
    },
    enabled: !!actor && !isFetching
  });
}

export function useAllProfiles() {
  const { actor, isFetching } = useActor();
  return useQuery<Profile[]>({
    queryKey: ['allProfiles'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllProfiles();
    },
    enabled: !!actor && !isFetching
  });
}

export function useAllNfcCards() {
  const { actor, isFetching } = useActor();
  return useQuery<[string, string][]>({
    queryKey: ['allNfcCards'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllNfcCards();
    },
    enabled: !!actor && !isFetching
  });
}

export function useAllBiometricIds() {
  const { actor, isFetching } = useActor();
  return useQuery<[string, string][]>({
    queryKey: ['allBiometricIds'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllBiometricIds();
    },
    enabled: !!actor && !isFetching
  });
}

// ─── User Mutations ───────────────────────────────────────────────────────────

export function useRegisterUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.registerUser(id, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allProfiles'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    }
  });
}

export function useAssignNfcCard() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, cardId }: { userId: string; cardId: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.assignNfcCard(userId, cardId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allNfcCards'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    }
  });
}

export function useAssignBiometricId() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, biometricId }: { userId: string; biometricId: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.assignBiometricId(userId, biometricId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allBiometricIds'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    }
  });
}

export function useAssignCallerUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ principal, role }: { principal: any; role: UserRole }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.assignCallerUserRole(principal, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callerRole'] });
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    }
  });
}

// ─── Attendance Queries ───────────────────────────────────────────────────────

export function useAllAttendanceRecords() {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ['allAttendanceRecords'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllAttendanceRecords();
    },
    enabled: !!actor && !isFetching
  });
}

export function useAttendanceByDate(startTime: bigint, endTime: bigint, enabled = true) {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendanceByDate', startTime.toString(), endTime.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAttendanceByDate(startTime, endTime);
    },
    enabled: !!actor && !isFetching && enabled
  });
}

export function useAttendanceByUserId(userId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendanceByUser', userId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAttendanceByUserId(userId);
    },
    enabled: !!actor && !isFetching && !!userId
  });
}

export function useAttendanceStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['attendanceStats'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAttendanceStats();
    },
    enabled: !!actor && !isFetching
  });
}

export function useRecentDayAttendanceCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ['recentDayAttendance'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getRecentDayAttendanceCount();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000
  });
}

export function useUserAttendanceStats(userId: string, startTime: bigint, endTime: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ['userAttendanceStats', userId, startTime.toString(), endTime.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserAttendanceStats(userId, startTime, endTime);
    },
    enabled: !!actor && !isFetching && !!userId
  });
}

// ─── Attendance Mutations ─────────────────────────────────────────────────────

export function useMarkAttendanceByNfc() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cardId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.markAttendanceByNfc(cardId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allAttendanceRecords'] });
      queryClient.invalidateQueries({ queryKey: ['attendanceStats'] });
      queryClient.invalidateQueries({ queryKey: ['recentDayAttendance'] });
    }
  });
}

export function useMarkAttendanceByBiometric() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (biometricId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.markAttendanceByBiometric(biometricId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allAttendanceRecords'] });
      queryClient.invalidateQueries({ queryKey: ['attendanceStats'] });
      queryClient.invalidateQueries({ queryKey: ['recentDayAttendance'] });
    }
  });
}

export function useDeactivateNfcCard() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cardId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deactivateNfcCard(cardId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allNfcCards'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    }
  });
}

export function useDeactivateBiometricId() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (biometricId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deactivateBiometricId(biometricId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allBiometricIds'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    }
  });
}

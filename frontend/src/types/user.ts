import { Profile, UserRole } from '../backend';

export { UserRole };
export type { Profile };

export interface UserStats {
  totalUsers: bigint;
  nfcRegistered: bigint;
  biometricRegistered: bigint;
}

export interface RegistrationFormData {
  id: string;
  name: string;
}

export interface NfcAssignmentData {
  userId: string;
  cardId: string;
}

export interface BiometricAssignmentData {
  userId: string;
  biometricId: string;
}

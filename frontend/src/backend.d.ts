import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface AttendanceRecord {
    method: AttendanceMethod;
    userId: string;
    timestamp: Time;
}
export interface Profile {
    name: string;
}
export enum AttendanceMethod {
    biometric = "biometric",
    nfcCard = "nfcCard"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignBiometricId(userId: string, biometricId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignNfcCard(userId: string, cardId: string): Promise<void>;
    biometricIdExists(biometricId: string): Promise<boolean>;
    deactivateBiometricId(biometricId: string): Promise<void>;
    deactivateNfcCard(cardId: string): Promise<void>;
    getAllAttendanceRecords(): Promise<Array<AttendanceRecord>>;
    getAllBiometricIds(): Promise<Array<[string, string]>>;
    getAllNfcCards(): Promise<Array<[string, string]>>;
    getAllProfiles(): Promise<Array<Profile>>;
    getAttendanceByDate(startTime: Time, endTime: Time): Promise<Array<AttendanceRecord>>;
    getAttendanceByMethod(method: AttendanceMethod): Promise<Array<AttendanceRecord>>;
    getAttendanceByUserId(userId: string): Promise<Array<AttendanceRecord>>;
    getAttendanceStats(): Promise<{
        recentMonthCount: bigint;
        biometricUsageCount: bigint;
        nfcUsageCount: bigint;
        totalRecords: bigint;
        recentWeekCount: bigint;
        recentDayCount: bigint;
    }>;
    getByMethodAndPeriod(method: AttendanceMethod, startTime: Time, endTime: Time): Promise<Array<AttendanceRecord>>;
    getCallerUserRole(): Promise<UserRole>;
    getFilteredAttendanceRecords(startTime: Time, endTime: Time, method: AttendanceMethod): Promise<Array<AttendanceRecord>>;
    getProfile(id: string): Promise<Profile>;
    getRecentDayAttendanceCount(): Promise<bigint>;
    getRecentMonthAttendanceCount(): Promise<bigint>;
    getRecentWeekAttendanceCount(): Promise<bigint>;
    getUserAttendanceStats(userId: string, startTime: Time, endTime: Time): Promise<{
        presentCount: bigint;
        totalRecords: bigint;
        absentCount: bigint;
    }>;
    getUserByBiometricId(biometricId: string): Promise<{
        id: string;
        name: string;
    } | null>;
    getUserByNfcCard(cardId: string): Promise<{
        id: string;
        name: string;
    } | null>;
    getUserStats(): Promise<{
        totalUsers: bigint;
        biometricRegistered: bigint;
        nfcRegistered: bigint;
    }>;
    isCallerAdmin(): Promise<boolean>;
    markAttendanceByBiometric(biometricId: string): Promise<void>;
    markAttendanceByNfc(cardId: string): Promise<void>;
    nfcCardExists(cardId: string): Promise<boolean>;
    registerUser(id: string, name: string): Promise<void>;
    verifyBiometricId(biometricId: string): Promise<string>;
    verifyNfcCard(cardId: string): Promise<string>;
}

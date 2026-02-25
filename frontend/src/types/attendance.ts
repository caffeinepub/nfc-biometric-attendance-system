import { AttendanceMethod, AttendanceRecord } from '../backend';

export { AttendanceMethod };
export type { AttendanceRecord };

export interface AttendanceStats {
  totalRecords: bigint;
  recentDayCount: bigint;
  recentWeekCount: bigint;
  recentMonthCount: bigint;
  nfcUsageCount: bigint;
  biometricUsageCount: bigint;
}

export interface UserAttendanceStats {
  totalRecords: bigint;
  presentCount: bigint;
  absentCount: bigint;
}

export interface FilterOptions {
  startTime?: bigint;
  endTime?: bigint;
  method?: AttendanceMethod | 'all';
}

export interface EnrichedAttendanceRecord extends AttendanceRecord {
  userName?: string;
}

import React, { useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from '@tanstack/react-router';
import { useAllAttendanceRecords, useAttendanceStats } from '../hooks/useQueries';
import AttendanceTable from '../components/AttendanceTable';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AttendanceRecord } from '../backend';
import { calcPercentage, getDaysAgoStart } from '../utils/dateHelpers';
import { History, TrendingUp, Calendar, Wifi, Fingerprint, ArrowLeft } from 'lucide-react';

export default function StudentAttendanceHistoryPage() {
  const navigate = useNavigate();
  const { isAuthenticated, principalId, isAdmin } = useAuth();
  const [rangeDays, setRangeDays] = useState(30);

  const { data: allRecords, isLoading: recordsLoading } = useAllAttendanceRecords();
  const { data: attendanceStats, isLoading: statsLoading } = useAttendanceStats();

  // Filter records for current user (if not admin, show only own records)
  const myRecords = useMemo<AttendanceRecord[]>(() => {
    if (!allRecords) return [];
    if (isAdmin) return allRecords;
    return allRecords.filter((r) => r.userId === principalId);
  }, [allRecords, principalId, isAdmin]);

  // Records within selected range
  const rangeStart = getDaysAgoStart(rangeDays);
  const rangeRecords = useMemo(() => {
    return myRecords.filter((r) => r.timestamp >= rangeStart);
  }, [myRecords, rangeStart]);

  // Stats for the range
  const presentCount = rangeRecords.length;
  const attendancePct = calcPercentage(presentCount, rangeDays);

  // Method breakdown
  const nfcCount = myRecords.filter((r) => r.method === 'nfcCard').length;
  const bioCount = myRecords.filter((r) => r.method === 'biometric').length;
  const totalCount = myRecords.length;

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="text-4xl">🔒</div>
          <h2 className="text-xl font-semibold">Not Authenticated</h2>
          <p className="text-muted-foreground">Please sign in to view attendance history.</p>
          <Button onClick={() => navigate({ to: '/' })}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/profile' })}
              className="h-8 px-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Profile
            </Button>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <History className="w-6 h-6 text-primary" />
            Attendance History
          </h1>
          <p className="text-muted-foreground mt-1">
            {isAdmin ? 'All attendance records' : 'Your personal attendance records'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Range:</span>
          <Select
            value={String(rangeDays)}
            onValueChange={(v) => setRangeDays(Number(v))}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="60">Last 60 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">Attendance Rate</p>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            {recordsLoading ? (
              <Skeleton className="h-10 w-20" />
            ) : (
              <>
                <p className="text-3xl font-bold tabular-nums">{attendancePct}%</p>
                <Progress value={attendancePct} className="h-1.5 mt-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {presentCount} / {rangeDays} days
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">Total Check-ins</p>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            {recordsLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <p className="text-3xl font-bold tabular-nums">{totalCount}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">NFC Scans</p>
              <Wifi className="w-4 h-4 text-primary" />
            </div>
            {recordsLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <p className="text-3xl font-bold tabular-nums">{nfcCount}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {totalCount > 0 ? Math.round((nfcCount / totalCount) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">Biometric Scans</p>
              <Fingerprint className="w-4 h-4 text-success" />
            </div>
            {recordsLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <p className="text-3xl font-bold tabular-nums">{bioCount}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {totalCount > 0 ? Math.round((bioCount / totalCount) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Attendance table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">
            {isAdmin ? 'All Records' : 'My Records'}
          </CardTitle>
          <CardDescription>
            {isAdmin
              ? 'Complete attendance log — filter by date or method'
              : 'Your complete attendance log — filter by date or method'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AttendanceTable
            records={myRecords}
            isLoading={recordsLoading}
            showUserColumn={isAdmin}
            showFilters={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}

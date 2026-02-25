import React, { useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import StatsCard from '../components/StatsCard';
import AttendanceTable from '../components/AttendanceTable';
import {
  useUserStats,
  useRecentDayAttendanceCount,
  useAllAttendanceRecords,
  useAllProfiles,
  useAttendanceStats
} from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Users,
  UserCheck,
  UserX,
  Activity,
  Wifi,
  Fingerprint,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin, isAdminLoading } = useAuth();

  const { data: userStats, isLoading: statsLoading } = useUserStats();
  const { data: todayCount, isLoading: todayLoading } = useRecentDayAttendanceCount();
  const { data: allRecords, isLoading: recordsLoading } = useAllAttendanceRecords();
  const { data: allProfiles, isLoading: profilesLoading } = useAllProfiles();
  const { data: attendanceStats, isLoading: attStatsLoading } = useAttendanceStats();

  const enrichedRecords = useMemo(() => {
    if (!allRecords) return [];
    return allRecords.map((r) => ({ ...r, userName: undefined }));
  }, [allRecords]);

  const totalUsers = Number(userStats?.totalUsers ?? 0);
  const todayPresent = Number(todayCount ?? 0);
  const todayAbsent = Math.max(0, totalUsers - todayPresent);
  const nfcCount = Number(attendanceStats?.nfcUsageCount ?? 0);
  const bioCount = Number(attendanceStats?.biometricUsageCount ?? 0);
  const totalRecords = Number(attendanceStats?.totalRecords ?? 0);
  const nfcPct = totalRecords > 0 ? Math.round((nfcCount / totalRecords) * 100) : 0;
  const bioPct = totalRecords > 0 ? Math.round((bioCount / totalRecords) * 100) : 0;

  const isLoading = statsLoading || todayLoading || isAdminLoading;

  if (!isAdminLoading && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="text-4xl">🔒</div>
          <h2 className="text-xl font-semibold">Access Denied</h2>
          <p className="text-muted-foreground">You need admin privileges to view this page.</p>
          <Button onClick={() => navigate({ to: '/profile' })}>Go to Profile</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Hero header */}
      <div
        className="relative rounded-2xl overflow-hidden p-8 text-white"
        style={{
          background:
            'linear-gradient(135deg, oklch(0.18 0.04 240) 0%, oklch(0.25 0.08 200) 100%)'
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url('/assets/generated/dashboard-hero-bg.dim_1440x320.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-white/60 mt-1">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => queryClient.invalidateQueries()}
              className="border-white/20 text-white hover:bg-white/10 hover:text-white bg-transparent"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => navigate({ to: '/users' })}
              className="bg-primary hover:bg-primary/90"
            >
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={totalUsers}
          icon={<Users className="w-5 h-5" />}
          description="Registered users"
          variant="primary"
          isLoading={isLoading}
        />
        <StatsCard
          title="Present Today"
          value={todayPresent}
          icon={<UserCheck className="w-5 h-5" />}
          description="Checked in today"
          variant="success"
          isLoading={isLoading}
        />
        <StatsCard
          title="Absent Today"
          value={todayAbsent}
          icon={<UserX className="w-5 h-5" />}
          description="Not checked in"
          variant="destructive"
          isLoading={isLoading}
        />
        <StatsCard
          title="Total Records"
          value={totalRecords}
          icon={<Activity className="w-5 h-5" />}
          description="All-time attendance"
          variant="default"
          isLoading={attStatsLoading}
        />
      </div>

      {/* Method breakdown + quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="shadow-card lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Scan Method Breakdown</CardTitle>
            <CardDescription>All-time usage statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-primary" />
                  <span>NFC Card</span>
                </div>
                <span className="font-semibold tabular-nums">
                  {nfcCount} ({nfcPct}%)
                </span>
              </div>
              <Progress value={nfcPct} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-success" />
                  <span>Biometric</span>
                </div>
                <span className="font-semibold tabular-nums">
                  {bioCount} ({bioPct}%)
                </span>
              </div>
              <Progress value={bioPct} className="h-2" />
            </div>

            <div className="pt-2 border-t border-border space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">NFC Registered</span>
                <span className="font-medium">{Number(userStats?.nfcRegistered ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Biometric Registered</span>
                <span className="font-medium">{Number(userStats?.biometricRegistered ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">This Week</span>
                <span className="font-medium">
                  {Number(attendanceStats?.recentWeekCount ?? 0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">This Month</span>
                <span className="font-medium">
                  {Number(attendanceStats?.recentMonthCount ?? 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Register New User',
                  desc: 'Add students or staff members',
                  icon: <Users className="w-5 h-5" />,
                  path: '/users',
                  color: 'bg-primary/10 text-primary'
                },
                {
                  title: 'Hardware Simulation',
                  desc: 'Test NFC & biometric scans',
                  icon: <Activity className="w-5 h-5" />,
                  path: '/hardware',
                  color: 'bg-success/10 text-success'
                }
              ].map((action) => (
                <button
                  key={action.path}
                  onClick={() => navigate({ to: action.path })}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-muted/50 transition-all text-left group"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${action.color}`}
                  >
                    {action.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{action.title}</p>
                    <p className="text-xs text-muted-foreground">{action.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Attendance Records</CardTitle>
          <CardDescription>
            All attendance records — filter by date or scan method
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AttendanceTable
            records={enrichedRecords}
            isLoading={recordsLoading || profilesLoading}
            showUserColumn={true}
            showFilters={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}

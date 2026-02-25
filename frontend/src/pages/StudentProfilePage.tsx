import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useAttendanceStats } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from '@tanstack/react-router';
import { History, Shield, User, Calendar, Activity } from 'lucide-react';

export default function StudentProfilePage() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, userProfile, profileLoading, principalId } = useAuth();
  const { data: attendanceStats, isLoading: statsLoading } = useAttendanceStats();

  const initials = userProfile?.name
    ? userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="text-4xl">🔒</div>
          <h2 className="text-xl font-semibold">Not Authenticated</h2>
          <p className="text-muted-foreground">Please sign in to view your profile.</p>
          <Button onClick={() => navigate({ to: '/' })}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-muted-foreground mt-1">
          Your account information and attendance overview
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <Card className="shadow-card lg:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-primary/15 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>

            {profileLoading ? (
              <>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-24" />
              </>
            ) : (
              <div>
                <h2 className="text-xl font-bold">{userProfile?.name ?? 'Unknown User'}</h2>
                <Badge variant="secondary" className="mt-1">
                  {isAdmin ? 'Administrator' : 'Student'}
                </Badge>
              </div>
            )}

            <div className="w-full pt-4 border-t border-border space-y-3">
              <div className="flex items-start gap-3 text-left">
                <User className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Principal ID</p>
                  <p className="text-xs font-mono break-all text-foreground/80">
                    {principalId ?? '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-left">
                <Shield className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="text-sm font-medium capitalize">
                    {isAdmin ? 'Admin' : 'Student'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-left">
                <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Today</p>
                  <p className="text-sm font-medium">
                    {new Date().toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            <Button className="w-full" onClick={() => navigate({ to: '/attendance' })}>
              <History className="w-4 h-4 mr-2" />
              View Attendance History
            </Button>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                System Overview
              </CardTitle>
              <CardDescription>Overall attendance statistics</CardDescription>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: 'Total Records',
                      value: Number(attendanceStats?.totalRecords ?? 0)
                    },
                    { label: 'Today', value: Number(attendanceStats?.recentDayCount ?? 0) },
                    { label: 'This Week', value: Number(attendanceStats?.recentWeekCount ?? 0) },
                    {
                      label: 'This Month',
                      value: Number(attendanceStats?.recentMonthCount ?? 0)
                    },
                    { label: 'NFC Scans', value: Number(attendanceStats?.nfcUsageCount ?? 0) },
                    {
                      label: 'Biometric Scans',
                      value: Number(attendanceStats?.biometricUsageCount ?? 0)
                    }
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-4 rounded-xl bg-muted/50 border border-border"
                    >
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-bold tabular-nums mt-1">{stat.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base">About Mess Attendance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Mess Attendance is a smart hostel mess attendance system powered by the Internet
                Computer Protocol. It supports NFC card and biometric-based check-ins for
                seamless, tamper-proof attendance tracking.
              </p>
              <p>
                All data is stored on-chain, ensuring transparency and immutability.
                Administrators can manage users, assign credentials, and view real-time analytics
                from the dashboard.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  'NFC Scanning',
                  'Biometric Auth',
                  'On-Chain Storage',
                  'Role-Based Access'
                ].map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

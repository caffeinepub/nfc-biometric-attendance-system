import React, { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Shield, Wifi, Fingerprint, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isAdmin,
    login,
    isLoggingIn,
    isInitializing,
    profileFetched,
    userProfile
  } = useAuth();

  useEffect(() => {
    if (isAuthenticated && profileFetched && userProfile !== null) {
      navigate({ to: isAdmin ? '/dashboard' : '/profile' });
    }
  }, [isAuthenticated, isAdmin, profileFetched, userProfile, navigate]);

  const features = [
    {
      icon: <Wifi className="w-5 h-5" />,
      label: 'NFC Card Scanning',
      desc: 'Instant attendance via NFC tap'
    },
    {
      icon: <Fingerprint className="w-5 h-5" />,
      label: 'Biometric Verification',
      desc: 'Secure fingerprint-based check-in'
    },
    {
      icon: <Shield className="w-5 h-5" />,
      label: 'Role-Based Access',
      desc: 'Admin, Staff & Student portals'
    },
    {
      icon: <CheckCircle2 className="w-5 h-5" />,
      label: 'Real-Time Analytics',
      desc: 'Live attendance dashboards'
    }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Left panel - hero */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{
          background:
            'linear-gradient(135deg, oklch(0.18 0.04 240) 0%, oklch(0.22 0.06 220) 50%, oklch(0.20 0.08 200) 100%)'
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
        <div className="relative z-10">
          {/* Centered logo in hero */}
          <div className="flex justify-center mb-12">
            <img
              src="/assets/generated/hostel-mess-logo.dim_320x80.png"
              alt="Hostel Mess Management Logo"
              className="h-16 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            {/* Fallback */}
            <div className="hidden items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary/20">
                <img
                  src="/assets/generated/mess-attendance-logo.dim_256x256.png"
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-white font-bold text-xl">Hostel Mess Management</h1>
                <p className="text-white/50 text-sm">Biometric Authentication</p>
              </div>
            </div>
          </div>

          <h2 className="text-white text-4xl font-bold leading-tight mb-4">
            Smart Attendance
            <br />
            <span style={{ color: 'oklch(0.72 0.15 185)' }}>for Modern Hostels</span>
          </h2>
          <p className="text-white/60 text-lg leading-relaxed mb-10">
            Automate mess attendance tracking with NFC cards and biometric verification. Real-time
            insights for administrators, seamless check-ins for students.
          </p>

          <div className="grid grid-cols-1 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'oklch(0.72 0.15 185 / 0.2)',
                    color: 'oklch(0.72 0.15 185)'
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{f.label}</p>
                  <p className="text-white/50 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/30 text-xs">
          Powered by Internet Computer Protocol
        </p>
      </div>

      {/* Right panel - login */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo - centered */}
          <div className="lg:hidden flex justify-center">
            <img
              src="/assets/generated/hostel-mess-logo.dim_320x80.png"
              alt="Hostel Mess Management Logo"
              className="h-14 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            {/* Fallback */}
            <div className="hidden items-center gap-3 justify-center">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary/20">
                <img
                  src="/assets/generated/mess-attendance-logo.dim_256x256.png"
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="font-bold text-xl">Hostel Mess Management</h1>
                <p className="text-muted-foreground text-sm">Biometric Authentication</p>
              </div>
            </div>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold">Welcome back</h2>
            <p className="text-muted-foreground mt-2">
              Sign in to access your attendance portal
            </p>
          </div>

          <Card className="shadow-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Sign In</CardTitle>
              <CardDescription>
                Use your Internet Identity to securely authenticate
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                className="w-full h-12 text-base font-semibold"
                size="lg"
              >
                {isLoggingIn || isInitializing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {isInitializing ? 'Initializing...' : 'Connecting...'}
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    Sign in with Internet Identity
                  </>
                )}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Secure & Decentralized
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: 'No Password', icon: '🔐' },
                  { label: 'On-Chain', icon: '⛓️' },
                  { label: 'Private', icon: '🛡️' }
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-lg bg-muted/50">
                    <div className="text-xl mb-1">{item.icon}</div>
                    <p className="text-xs text-muted-foreground font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            By signing in, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}

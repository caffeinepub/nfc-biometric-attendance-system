import React, { useState } from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { useAuth } from '../hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  LayoutDashboard,
  Users,
  Cpu,
  History,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Wifi
} from 'lucide-react';
import { cn } from '../lib/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
    adminOnly: true
  },
  {
    label: 'Users',
    path: '/users',
    icon: <Users className="w-4 h-4" />,
    adminOnly: true
  },
  {
    label: 'Hardware Sim',
    path: '/hardware',
    icon: <Cpu className="w-4 h-4" />,
    adminOnly: true
  },
  {
    label: 'My Profile',
    path: '/profile',
    icon: <User className="w-4 h-4" />,
    adminOnly: false
  },
  {
    label: 'Attendance',
    path: '/attendance',
    icon: <History className="w-4 h-4" />,
    adminOnly: false
  }
];

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, userProfile, logout, isLoggingIn } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly) return isAdmin;
    return true;
  });

  const initials = userProfile?.name
    ? userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-sidebar-border bg-sidebar shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - centered */}
          <div
            className="flex items-center justify-center cursor-pointer flex-shrink-0"
            onClick={() => navigate({ to: isAdmin ? '/dashboard' : '/profile' })}
          >
            <img
              src="/assets/generated/hostel-mess-logo.dim_320x80.png"
              alt="Hostel Mess Management Logo"
              className="h-10 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            {/* Fallback text if image fails */}
            <div className="hidden items-center gap-2">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-primary/20 flex items-center justify-center">
                <img
                  src="/assets/generated/mess-attendance-logo.dim_256x256.png"
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-bold text-sidebar-foreground text-base">Hostel Mess Management</span>
            </div>
          </div>

          {/* Desktop Nav */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1">
              {visibleItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate({ to: item.path })}
                  className={cn('nav-link', isActive(item.path) && 'active')}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="flex items-center gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    >
                      <Avatar className="w-7 h-7">
                        <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-sm font-medium">
                        {userProfile?.name ?? 'User'}
                      </span>
                      <ChevronDown className="w-3 h-3 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-3 py-2">
                      <p className="text-sm font-medium">{userProfile?.name ?? 'User'}</p>
                      <p className="text-xs text-muted-foreground">
                        {isAdmin ? 'Administrator' : 'Student'}
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => navigate({ to: '/profile' })}
                      className="cursor-pointer"
                    >
                      <User className="w-4 h-4 mr-2" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={logout}
                      className="cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile menu toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-sidebar-foreground hover:bg-sidebar-accent"
                  onClick={() => setMobileOpen(!mobileOpen)}
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-sidebar-foreground/60 text-sm hidden sm:block">
                  {isLoggingIn ? 'Connecting...' : 'Not connected'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {isAuthenticated && mobileOpen && (
          <nav className="md:hidden border-t border-sidebar-border py-3 space-y-1 animate-fade-in">
            {visibleItems.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  navigate({ to: item.path });
                  setMobileOpen(false);
                }}
                className={cn('nav-link w-full text-left', isActive(item.path) && 'active')}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

'use client';

import { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  LayoutDashboard,
  Swords,
  PenTool,
  Users,
  User,
  Trophy,
  BarChart3,
  Shield,
  Menu,
  X,
  ChevronRight,
  Sun,
  Moon,
  Bell,
  LogOut,
  LogIn,
  CircleDot,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from 'next-themes';
import { useAppStore } from '@/store/app-store';
import { NAV_ITEMS } from '@/lib/constants';
import type { NavItem } from '@/lib/types';
import dynamic from 'next/dynamic';

// Dynamic imports
const DashboardView = dynamic(() => import('@/views/dashboard-view'), { ssr: false });
const MatchCenterView = dynamic(() => import('@/views/match-center-view'), { ssr: false });
const LiveScoringView = dynamic(() => import('@/views/live-scoring-view'), { ssr: false });
const TeamsView = dynamic(() => import('@/views/teams-view'), { ssr: false });
const PlayersView = dynamic(() => import('@/views/players-view'), { ssr: false });
const TournamentsView = dynamic(() => import('@/views/tournaments-view'), { ssr: false });
const AnalyticsView = dynamic(() => import('@/views/analytics-view'), { ssr: false });
const AdminView = dynamic(() => import('@/views/admin-view'), { ssr: false });
const LandingView = dynamic(() => import('@/views/landing-view'), { ssr: false });
const AuthDialog = dynamic(() => import('@/views/auth-dialog'), { ssr: false });

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home, LayoutDashboard, Swords, PenTool, Users, User, Trophy, BarChart3, Shield,
};

// ─── Sidebar Component ────────────────────────────────────────────────────

function Sidebar() {
  const { currentView, setCurrentView, sidebarOpen, setSidebarOpen, user } = useAppStore();

  const handleNavClick = (viewId: NavItem) => {
    setCurrentView(viewId);
  };

  const filteredNav = NAV_ITEMS.filter(
    (item) => item.id !== 'admin' || user?.role === 'ADMIN'
  );

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed top-0 left-0 z-50 h-full w-64 border-r bg-card flex flex-col transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 p-4 border-b">
          <CircleDot className="h-7 w-7 text-primary" />
          <span className="text-lg font-bold tracking-tight">CricBoard</span>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-1 px-2">
            {filteredNav.map((item) => {
              const IconComp = ICON_MAP[item.icon];
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all text-left ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {IconComp && <IconComp className="h-4 w-4 shrink-0" />}
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-70" />}
                </button>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="border-t p-3">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-muted-foreground">CricBoard v1.0</span>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

// ─── Mobile Bottom Navigation ─────────────────────────────────────────────

function MobileBottomNav() {
  const { currentView, setCurrentView } = useAppStore();
  const quickNavItems = NAV_ITEMS.filter((item) =>
    ['landing', 'dashboard', 'matches', 'live-scoring', 'tournaments'].includes(item.id)
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t bg-card/95 backdrop-blur-md md:hidden">
      <div className="flex items-center justify-around py-1.5">
        {quickNavItems.map((item) => {
          const IconComp = ICON_MAP[item.icon];
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-md transition-colors min-w-[48px] ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {IconComp && <IconComp className="h-5 w-5" />}
              <span className="text-[10px] font-medium leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────

function TopBar() {
  const { currentView, setSidebarOpen, user, logout, setCurrentView } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [authOpen, setAuthOpen] = useState(false);
  const isLanding = currentView === 'landing';

  return (
    <>
      <header className={`sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card/80 backdrop-blur-md px-4 md:px-6`}>
        {!isLanding && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden shrink-0"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}

        {isLanding ? (
          <div className="flex items-center gap-2 flex-1">
            <CircleDot className="h-5 w-5 text-primary" />
            <span className="text-base font-bold tracking-tight">CricBoard</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-sm font-medium truncate">
              {NAV_ITEMS.find((n) => n.id === currentView)?.label || 'CricBoard'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Button variant="ghost" size="icon" className="h-8 w-8 relative">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center">
              3
            </span>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 h-8 px-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-bold">
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-xs font-medium max-w-[100px] truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <Badge variant="secondary" className="mt-1 text-[10px]">{user.role}</Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentView('dashboard')}>
                  <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-500">
                  <LogOut className="h-4 w-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={() => setAuthOpen(true)}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </Button>
          )}
        </div>
      </header>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────

export default function HomePage() {
  const { currentView, setSidebarOpen, setSelectedMatchId } = useAppStore();

  useEffect(() => {
    if (currentView !== 'matches') {
      setSelectedMatchId(null);
    }
  }, [currentView, setSelectedMatchId]);

  const renderView = useCallback(() => {
    switch (currentView) {
      case 'landing': return <LandingView />;
      case 'dashboard': return <DashboardView />;
      case 'matches': return <MatchCenterView />;
      case 'live-scoring': return <LiveScoringView />;
      case 'teams': return <TeamsView />;
      case 'players': return <PlayersView />;
      case 'tournaments': return <TournamentsView />;
      case 'analytics': return <AnalyticsView />;
      case 'admin': return <AdminView />;
      default: return null;
    }
  }, [currentView]);

  const isLanding = currentView === 'landing';

  return (
    <div className={`flex min-h-screen overflow-hidden bg-background ${isLanding ? '' : 'h-screen'}`}>
      {!isLanding && <Sidebar />}

      <div className={`flex flex-1 flex-col min-w-0 overflow-hidden ${isLanding ? '' : ''}`}>
        <TopBar />

        <main className={`flex-1 overflow-y-auto ${isLanding ? '' : 'pb-16 md:pb-4'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={isLanding ? '' : 'min-h-full'}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {!isLanding && <MobileBottomNav />}
    </div>
  );
}
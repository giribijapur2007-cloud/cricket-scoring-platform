'use client';

import { useState, useEffect, useCallback, type ComponentType, type LucideProps } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAppStore } from '@/store/app-store';
import { NAV_ITEMS } from '@/lib/constants';
import type { NavItem } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  Circle,
  Sun,
  Moon,
  Bell,
  Menu,
  LogOut,
  Settings,
  User as UserIcon,
  Home,
  LayoutDashboard,
  Swords,
  PenTool,
  Users,
  Trophy,
  BarChart3,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogIn,
} from 'lucide-react';

import { AuthDialog } from '@/views/auth-dialog';
import { LandingView } from '@/views/landing-view';

/* ------------------------------------------------------------------ */
/*  Icon map                                                            */
/* ------------------------------------------------------------------ */

const iconMap: Record<string, ComponentType<LucideProps>> = {
  Home,
  LayoutDashboard,
  Swords,
  PenTool,
  Users,
  User: UserIcon,
  Trophy,
  BarChart3,
  Shield,
};

/* ------------------------------------------------------------------ */
/*  Sidebar nav items (exclude 'landing' from sidebar)                 */
/* ------------------------------------------------------------------ */

const sidebarNavItems = NAV_ITEMS.filter((item) => item.id !== 'landing');

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export function AppShell({ children }: { children?: React.ReactNode }) {
  const isMobile = useIsMobile();
  const { theme, setTheme } = useTheme();

  // Store
  const currentView = useAppStore((s) => s.currentView);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const user = useAppStore((s) => s.user);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const logout = useAppStore((s) => s.logout);

  // Local UI state
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Listen for auth dialog open events from landing view
  useEffect(() => {
    const handler = () => setAuthDialogOpen(true);
    window.addEventListener('open-auth-dialog', handler);
    return () => window.removeEventListener('open-auth-dialog', handler);
  }, []);

  const isLanding = currentView === 'landing';
  const isAdmin = user?.role === 'ADMIN';

  const handleNavClick = useCallback(
    (view: NavItem) => {
      setCurrentView(view);
      setSidebarOpen(false);
    },
    [setCurrentView, setSidebarOpen]
  );

  const handleLogout = useCallback(() => {
    logout();
  }, [logout]);

  /* ---- Sidebar Content (shared between desktop & mobile) ---- */
  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 py-5 shrink-0">
        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shadow-md shadow-red-600/20 shrink-0">
          <Circle className="size-4 text-white fill-white" />
        </div>
        <AnimatePresence>
          {(!sidebarCollapsed || isMobile) && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="font-bold text-primary text-lg whitespace-nowrap overflow-hidden"
            >
              CricBoard
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <Separator className="opacity-50" />

      {/* Nav Items */}
      <ScrollArea className="flex-1 py-3 px-2">
        <nav className="flex flex-col gap-1">
          {sidebarNavItems
            .filter((item) => item.id !== 'admin' || isAdmin)
            .map((item) => {
              const Icon = iconMap[item.icon] || Circle;
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`
                    group flex flex-col items-center justify-center gap-1 rounded-lg py-3 px-1
                    transition-colors duration-150
                    ${active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }
                    ${sidebarCollapsed && !isMobile ? 'px-1' : ''}
                  `}
                  title={item.label}
                >
                  <Icon className={`size-5 shrink-0 ${active ? 'text-primary' : ''}`} />
                  <AnimatePresence>
                    {(!sidebarCollapsed || isMobile) && (
                      <motion.span
                        initial={{ opacity: 0, width: 0, height: 0 }}
                        animate={{ opacity: 1, width: 'auto', height: 'auto' }}
                        exit={{ opacity: 0, width: 0, height: 0 }}
                        className="text-[10px] font-medium leading-tight whitespace-nowrap overflow-hidden"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
        </nav>
      </ScrollArea>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <>
          <Separator className="opacity-50" />
          <div className="shrink-0 p-2">
            <button
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="flex items-center justify-center w-full rounded-lg py-2.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronLeft className="size-4" />
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );

  /* ---- Top Nav ---- */
  const topNav = (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 glass-card">
      <div
        className={`flex items-center justify-between h-14 px-3 sm:px-4 transition-all duration-300 ${
          !isLanding && !isMobile
            ? sidebarCollapsed
              ? 'ml-16'
              : 'ml-16'
            : ''
        }`}
        style={
          !isLanding && !isMobile
            ? { marginLeft: sidebarCollapsed ? 80 : 80 }
            : undefined
        }
      >
        {/* Left: Brand on mobile / hamburger on app */}
        <div className="flex items-center gap-2">
          {isLanding ? (
            <>
              <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center shadow-sm">
                <Circle className="size-3.5 text-white fill-white" />
              </div>
              <span className="font-bold text-primary text-base">CricBoard</span>
            </>
          ) : isMobile ? (
            <>
              {/* Mobile: Sheet sidebar trigger */}
              <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-9">
                    <Menu className="size-5" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation</SheetTitle>
                  </SheetHeader>
                  {sidebarContent}
                </SheetContent>
              </Sheet>
              <span className="font-bold text-primary text-base ml-1">CricBoard</span>
            </>
          ) : (
            /* Desktop app: search placeholder area */
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span className="font-medium text-foreground capitalize">
                {currentView.replace(/-/g, ' ')}
              </span>
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1.5">
          {/* Theme toggle */}
          {(theme !== undefined) && (
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
          )}

          {/* Notifications */}
          {isAuthenticated && (
            <Button variant="ghost" size="icon" className="size-9 relative">
              <Bell className="size-4" />
              <Badge className="absolute -top-0.5 -right-0.5 size-4 p-0 flex items-center justify-center text-[10px] bg-red-500 border-0">
                3
              </Badge>
              <span className="sr-only">Notifications</span>
            </Button>
          )}

          {/* User avatar or login */}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="size-8">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentView('dashboard')}>
                  <UserIcon className="size-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="size-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="size-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-sm"
              onClick={() => setAuthDialogOpen(true)}
            >
              <LogIn className="size-4" />
              <span className="hidden sm:inline">Login</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );

  /* ---- Render ---- */
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Always render top nav */}
      {topNav}

      {isLanding ? (
        /* Landing: no sidebar, full-width content */
        <main className="flex-1">
          <LandingView />
          {children}
        </main>
      ) : (
        /* App layout: sidebar + content */
        <div className="flex flex-1 overflow-hidden">
          {/* Desktop sidebar */}
          {!isMobile && (
            <motion.aside
              className="fixed left-0 top-14 bottom-0 z-40 border-r border-border/50 bg-card/50 backdrop-blur-md flex flex-col overflow-hidden"
              animate={{ width: sidebarCollapsed ? 64 : 64 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            >
              {sidebarContent}
            </motion.aside>
          )}

          {/* Main content area */}
          <main className="flex-1 overflow-y-auto" style={{ marginLeft: isMobile ? 0 : 64 }}>
            <div className="p-4 sm:p-6">
              {children || (
                <div className="flex items-center justify-center h-[60vh]">
                  <p className="text-muted-foreground">
                    {currentView.replace(/-/g, ' ')} view coming soon…
                  </p>
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* Auth Dialog */}
      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </div>
  );
}
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Users,
  Trophy,
  MapPin,
  ScrollText,
  CreditCard,
  Settings,
  Activity,
  Server,
  Wifi,
  HardDrive,
  Search,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  UserX,
  Filter,
  CheckCircle2,
  XCircle,
  Save,
  LayoutDashboard,
  type LucideIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableFooter,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAppStore } from '@/store/app-store';
import type { UserRole } from '@/lib/types';

// ─── Animation Variants ───────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

// ─── Chart Colors ─────────────────────────────────────────────────────────

const CHART_COLORS = ['#059669', '#d97706', '#dc2626', '#06b6d4', '#ea580c'];

// ─── Custom Tooltip ───────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 font-semibold text-popover-foreground">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-popover-foreground">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span>{entry.name}: <strong>{entry.value}</strong></span>
        </div>
      ))}
    </div>
  );
}

// ─── Mock Data ────────────────────────────────────────────────────────────

const apiRequestsData = [
  { day: 'Mon', requests: 12400 },
  { day: 'Tue', requests: 15800 },
  { day: 'Wed', requests: 13200 },
  { day: 'Thu', requests: 18700 },
  { day: 'Fri', requests: 21400 },
  { day: 'Sat', requests: 25600 },
  { day: 'Sun', requests: 22100 },
];

const mockUsers = [
  { id: '1', name: 'Admin User', email: 'admin@cricboard.com', role: 'ADMIN' as UserRole, status: 'Active', verified: true, joined: '2024-01-15' },
  { id: '2', name: 'Rahul Sharma', email: 'captain@cricboard.com', role: 'CAPTAIN' as UserRole, status: 'Active', verified: true, joined: '2024-02-03' },
  { id: '3', name: 'Amit Kumar', email: 'scorer@cricboard.com', role: 'SCORER' as UserRole, status: 'Active', verified: true, joined: '2024-02-10' },
  { id: '4', name: 'Priya Patel', email: 'organizer@cricboard.com', role: 'TOURNAMENT_ORGANIZER' as UserRole, status: 'Active', verified: true, joined: '2024-03-01' },
  { id: '5', name: 'Guest User', email: 'viewer@cricboard.com', role: 'VIEWER' as UserRole, status: 'Active', verified: true, joined: '2024-03-15' },
  { id: '6', name: 'Virat Kohli', email: 'virat.kohli@cricboard.com', role: 'PLAYER' as UserRole, status: 'Active', verified: true, joined: '2024-01-20' },
  { id: '7', name: 'Rohit Sharma', email: 'rohit.sharma@cricboard.com', role: 'PLAYER' as UserRole, status: 'Active', verified: true, joined: '2024-01-20' },
  { id: '8', name: 'Jasprit Bumrah', email: 'jasprit.bumrah@cricboard.com', role: 'PLAYER' as UserRole, status: 'Inactive', verified: false, joined: '2024-01-22' },
  { id: '9', name: 'Ravindra Jadeja', email: 'ravindra.jadeja@cricboard.com', role: 'PLAYER' as UserRole, status: 'Active', verified: true, joined: '2024-01-22' },
  { id: '10', name: 'MS Dhoni', email: 'ms.dhoni@cricboard.com', role: 'PLAYER' as UserRole, status: 'Active', verified: true, joined: '2024-02-01' },
];

const mockTournaments = [
  { id: '1', name: 'CricBoard Premier League', format: 'LEAGUE', status: 'LIVE', teams: 8, matches: 28, created: '2024-01-10' },
  { id: '2', name: 'Champions Trophy', format: 'KNOCKOUT', status: 'COMPLETED', teams: 16, matches: 15, created: '2024-02-15' },
  { id: '3', name: 'City Cup 2024', format: 'ROUND_ROBIN', status: 'UPCOMING', teams: 6, matches: 15, created: '2024-04-01' },
  { id: '4', name: 'Super League Season 2', format: 'SUPER_LEAGUE', status: 'COMPLETED', teams: 10, matches: 45, created: '2023-11-20' },
  { id: '5', name: 'Inter-Corporate Tournament', format: 'KNOCKOUT', status: 'CANCELLED', teams: 12, matches: 0, created: '2024-03-10' },
  { id: '6', name: 'District Championship', format: 'LEAGUE', status: 'LIVE', teams: 10, matches: 18, created: '2024-03-25' },
];

const mockGrounds = [
  { id: '1', name: 'CricBoard Stadium', city: 'Mumbai', pitchType: 'Grass', capacity: 45000, floodlights: true },
  { id: '2', name: 'Green Park Arena', city: 'Kanpur', pitchType: 'Clay', capacity: 32000, floodlights: true },
  { id: '3', name: 'Eden Sports Complex', city: 'Kolkata', pitchType: 'Grass', capacity: 66000, floodlights: true },
  { id: '4', name: 'Chinnaswamy Ground', city: 'Bangalore', pitchType: 'Hybrid', capacity: 40000, floodlights: true },
  { id: '5', name: 'Rajputana Cricket Ground', city: 'Jaipur', pitchType: 'Grass', capacity: 30000, floodlights: false },
  { id: '6', name: 'Chepauk Stadium', city: 'Chennai', pitchType: 'Clay', capacity: 38000, floodlights: true },
];

const mockAuditLogs = [
  { id: '1', timestamp: '2024-04-15 14:32:10', user: 'Admin User', action: 'CREATE', resource: 'Tournament', details: 'Created "CricBoard Premier League"' },
  { id: '2', timestamp: '2024-04-15 13:18:45', user: 'Priya Patel', action: 'UPDATE', resource: 'Match', details: 'Updated schedule for Match #5' },
  { id: '3', timestamp: '2024-04-15 12:05:22', user: 'Rahul Sharma', action: 'SCORE', resource: 'Match', details: 'Recorded ball-by-ball for Match #3' },
  { id: '4', timestamp: '2024-04-14 18:45:33', user: 'Admin User', action: 'DELETE', resource: 'Ground', details: 'Removed "Old Ground Arena"' },
  { id: '5', timestamp: '2024-04-14 16:20:11', user: 'Amit Kumar', action: 'CREATE', resource: 'Scorecard', details: 'Created scorecard for Match #7' },
  { id: '6', timestamp: '2024-04-14 11:10:05', user: 'Admin User', action: 'UPDATE', resource: 'User', details: 'Changed role of Jasprit Bumrah' },
  { id: '7', timestamp: '2024-04-13 19:30:00', user: 'Priya Patel', action: 'UPDATE', resource: 'Tournament', details: 'Updated bracket for Champions Trophy' },
  { id: '8', timestamp: '2024-04-13 15:22:18', user: 'Rahul Sharma', action: 'SCORE', resource: 'Match', details: 'Recorded final score for Match #2' },
  { id: '9', timestamp: '2024-04-13 09:15:42', user: 'Admin User', action: 'CREATE', resource: 'Team', details: 'Created team "Delhi Dynamos"' },
  { id: '10', timestamp: '2024-04-12 14:00:00', user: 'Amit Kumar', action: 'UPDATE', resource: 'Match', details: 'Updated result for Match #1' },
];

const revenueData = [
  { month: 'Jan', revenue: 4200 },
  { month: 'Feb', revenue: 5800 },
  { month: 'Mar', revenue: 6100 },
  { month: 'Apr', revenue: 7500 },
  { month: 'May', revenue: 8200 },
  { month: 'Jun', revenue: 9100 },
];

const mockSubscriptions = [
  { id: '1', user: 'Admin User', plan: 'Enterprise', status: 'Active', amount: '$99/mo', start: '2024-01-15', end: '2025-01-15' },
  { id: '2', user: 'Priya Patel', plan: 'Pro', status: 'Active', amount: '$29/mo', start: '2024-02-03', end: '2024-08-03' },
  { id: '3', user: 'Rahul Sharma', plan: 'Pro', status: 'Active', amount: '$29/mo', start: '2024-02-10', end: '2024-08-10' },
  { id: '4', user: 'Amit Kumar', plan: 'Premium', status: 'Active', amount: '$12/mo', start: '2024-03-01', end: '2024-06-01' },
  { id: '5', user: 'Guest User', plan: 'Free', status: 'Active', amount: '$0', start: '2024-03-15', end: '—' },
  { id: '6', user: 'Virat Kohli', plan: 'Free', status: 'Active', amount: '$0', start: '2024-01-20', end: '—' },
  { id: '7', user: 'Jasprit Bumrah', plan: 'Premium', status: 'Expired', amount: '$12/mo', start: '2024-01-22', end: '2024-04-22' },
  { id: '8', user: 'Ravindra Jadeja', plan: 'Pro', status: 'Active', amount: '$29/mo', start: '2024-02-15', end: '2024-08-15' },
];

// ─── Admin Sidebar Items ──────────────────────────────────────────────────

interface AdminTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

const adminTabs: AdminTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'tournaments', label: 'Tournaments', icon: Trophy },
  { id: 'grounds', label: 'Grounds', icon: MapPin },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'settings', label: 'Settings', icon: Settings },
];

// ─── Role Badge Helper ────────────────────────────────────────────────────

const roleBadgeVariant: Record<string, string> = {
  ADMIN: 'bg-red-500/10 text-red-600 hover:bg-red-500/10',
  ASSOCIATION_ADMIN: 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/10',
  TOURNAMENT_ORGANIZER: 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/10',
  CAPTAIN: 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10',
  SCORER: 'bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/10',
  PLAYER: 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10',
  VIEWER: 'bg-gray-500/10 text-gray-600 hover:bg-gray-500/10',
  GUEST: 'bg-gray-500/10 text-gray-600 hover:bg-gray-500/10',
};

const statusBadgeVariant: Record<string, string> = {
  Active: 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10',
  Inactive: 'bg-gray-500/10 text-gray-600 hover:bg-gray-500/10',
  Expired: 'bg-red-500/10 text-red-600 hover:bg-red-500/10',
};

const tournamentStatusVariant: Record<string, string> = {
  LIVE: 'bg-red-500 text-white hover:bg-red-500',
  COMPLETED: 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10',
  UPCOMING: 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/10',
  CANCELLED: 'bg-gray-500/10 text-gray-600 hover:bg-gray-500/10',
};

const actionColorVariant: Record<string, string> = {
  CREATE: 'bg-emerald-500/10 text-emerald-600',
  UPDATE: 'bg-amber-500/10 text-amber-600',
  DELETE: 'bg-red-500/10 text-red-600',
  SCORE: 'bg-cyan-500/10 text-cyan-600',
};

// ─── Main Component ───────────────────────────────────────────────────────

export function AdminView() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Users tab state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  // Audit tab state
  const [auditActionFilter, setAuditActionFilter] = useState('all');
  const [auditResourceFilter, setAuditResourceFilter] = useState('all');

  // Settings tab state
  const [settings, setSettings] = useState({
    appName: 'CricBoard',
    defaultOvers: '20',
    maxOversPerBowler: '4',
    enableLiveScoring: true,
    enableComments: true,
    enableSocialFeatures: true,
    enableNotifications: true,
    maintenanceMode: false,
  });

  // Filtered data
  const filteredUsers = useMemo(() => {
    return mockUsers.filter((u) => {
      const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      return matchSearch && matchRole;
    });
  }, [userSearch, userRoleFilter]);

  const filteredAuditLogs = useMemo(() => {
    return mockAuditLogs.filter((log) => {
      const matchAction = auditActionFilter === 'all' || log.action === auditActionFilter;
      const matchResource = auditResourceFilter === 'all' || log.resource === auditResourceFilter;
      return matchAction && matchResource;
    });
  }, [auditActionFilter, auditResourceFilter]);

  // Subscription summary
  const subSummary = useMemo(() => {
    const planCounts = { Free: 0, Premium: 0, Pro: 0, Enterprise: 0 };
    mockSubscriptions.forEach((s) => {
      if (s.plan in planCounts) planCounts[s.plan as keyof typeof planCounts]++;
    });
    return planCounts;
  }, []);

  const systemStats = [
    { label: 'Total Users', value: '1,247', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Active Sessions', value: '342', icon: Wifi, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    { label: 'API Requests Today', value: '129,200', icon: Activity, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Storage Used', value: '4.2 GB', icon: HardDrive, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  const subCards = [
    { label: 'Free Users', value: subSummary.Free, color: 'text-gray-500', bg: 'bg-gray-500/10', icon: Users },
    { label: 'Premium', value: subSummary.Premium, color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CreditCard },
    { label: 'Pro', value: subSummary.Pro, color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Trophy },
    { label: 'Enterprise', value: subSummary.Enterprise, color: 'text-cyan-500', bg: 'bg-cyan-500/10', icon: Shield },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
            <Shield className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">Manage users, tournaments, and platform settings</p>
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation — Sidebar on desktop, horizontal on mobile */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden sm:block w-56 shrink-0">
          <nav className="sticky top-4 space-y-1">
            {adminTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Horizontal Tabs */}
        <div className="flex-1 sm:hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex w-full overflow-x-auto gap-1 flex-nowrap">
              {adminTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-1.5 text-xs shrink-0 px-2">
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.slice(0, 4)}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* ─── Dashboard Tab ─── */}
          {activeTab === 'dashboard' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {systemStats.map((stat) => (
                  <Card key={stat.label}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground sm:text-sm">{stat.label}</p>
                          <p className="text-xl sm:text-2xl font-bold tracking-tight">{stat.value}</p>
                        </div>
                        <div className={`rounded-lg p-2 ${stat.bg}`}>
                          <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">API Requests — Last 7 Days</CardTitle>
                  <CardDescription>Server load overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={apiRequestsData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Line type="monotone" dataKey="requests" stroke={CHART_COLORS[0]} strokeWidth={2.5} dot={{ r: 5, fill: CHART_COLORS[0] }} name="Requests" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Users Tab ─── */}
          {activeTab === 'users' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">User Management</CardTitle>
                  <CardDescription>Manage platform users and their roles</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Filters */}
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or email..."
                        className="pl-9"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                      />
                    </div>
                    <Select value={userRoleFilter} onValueChange={setUserRoleFilter}>
                      <SelectTrigger className="w-full sm:w-44">
                        <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder="Filter by role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="CAPTAIN">Captain</SelectItem>
                        <SelectItem value="SCORER">Scorer</SelectItem>
                        <SelectItem value="TOURNAMENT_ORGANIZER">Organizer</SelectItem>
                        <SelectItem value="PLAYER">Player</SelectItem>
                        <SelectItem value="VIEWER">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Table */}
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[250px]">Name</TableHead>
                          <TableHead className="hidden sm:table-cell">Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead className="hidden md:table-cell">Status</TableHead>
                          <TableHead className="hidden lg:table-cell">Verified</TableHead>
                          <TableHead className="hidden md:table-cell">Joined</TableHead>
                          <TableHead className="w-12">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-2.5">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                    {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium truncate">{user.name}</p>
                                  <p className="text-xs text-muted-foreground sm:hidden truncate">{user.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{user.email}</TableCell>
                            <TableCell>
                              <Badge className={roleBadgeVariant[user.role] || ''}>{user.role.replace(/_/g, ' ')}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge className={statusBadgeVariant[user.status] || ''}>{user.status}</Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {user.verified ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500" />
                              )}
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{user.joined}</TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>
                                    <Pencil className="h-4 w-4 mr-2" />Edit Role
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <UserX className="h-4 w-4 mr-2" />Deactivate
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <Eye className="h-4 w-4 mr-2" />View Details
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-xs text-muted-foreground">
                            Showing 1–{filteredUsers.length} of {filteredUsers.length} users
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Tournaments Tab ─── */}
          {activeTab === 'tournaments' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Tournament Management</CardTitle>
                  <CardDescription>View and manage all tournaments on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="hidden sm:table-cell">Format</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="hidden md:table-cell text-right">Teams</TableHead>
                          <TableHead className="hidden md:table-cell text-right">Matches</TableHead>
                          <TableHead className="hidden lg:table-cell">Created</TableHead>
                          <TableHead className="w-12">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockTournaments.map((t) => (
                          <TableRow key={t.id}>
                            <TableCell className="font-medium">{t.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge variant="outline">{t.format.replace(/_/g, ' ')}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={tournamentStatusVariant[t.status] || ''}>{t.status}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-right">{t.teams}</TableCell>
                            <TableCell className="hidden md:table-cell text-right">{t.matches}</TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{t.created}</TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
                                  <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-600"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-xs text-muted-foreground">
                            Showing 1–{mockTournaments.length} of {mockTournaments.length} tournaments
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Grounds Tab ─── */}
          {activeTab === 'grounds' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Ground Management</CardTitle>
                  <CardDescription>Manage cricket grounds and venues</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="hidden sm:table-cell">City</TableHead>
                          <TableHead className="hidden md:table-cell">Pitch Type</TableHead>
                          <TableHead className="hidden md:table-cell text-right">Capacity</TableHead>
                          <TableHead className="hidden lg:table-cell">Floodlights</TableHead>
                          <TableHead className="w-12">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockGrounds.map((g) => (
                          <TableRow key={g.id}>
                            <TableCell className="font-medium">{g.name}</TableCell>
                            <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{g.city}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge variant="outline">{g.pitchType}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-right">{g.capacity?.toLocaleString()}</TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {g.floodlights ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500" />
                              )}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
                                  <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-600"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-xs text-muted-foreground">
                            Showing 1–{mockGrounds.length} of {mockGrounds.length} grounds
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Audit Logs Tab ─── */}
          {activeTab === 'audit' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Audit Logs</CardTitle>
                  <CardDescription>Track all platform activities and changes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Filters */}
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Select value={auditActionFilter} onValueChange={setAuditActionFilter}>
                      <SelectTrigger className="w-full sm:w-40">
                        <SelectValue placeholder="Action type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Actions</SelectItem>
                        <SelectItem value="CREATE">Create</SelectItem>
                        <SelectItem value="UPDATE">Update</SelectItem>
                        <SelectItem value="DELETE">Delete</SelectItem>
                        <SelectItem value="SCORE">Score</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={auditResourceFilter} onValueChange={setAuditResourceFilter}>
                      <SelectTrigger className="w-full sm:w-40">
                        <SelectValue placeholder="Resource type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Resources</SelectItem>
                        <SelectItem value="Tournament">Tournament</SelectItem>
                        <SelectItem value="Match">Match</SelectItem>
                        <SelectItem value="User">User</SelectItem>
                        <SelectItem value="Team">Team</SelectItem>
                        <SelectItem value="Ground">Ground</SelectItem>
                        <SelectItem value="Scorecard">Scorecard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="hidden lg:table-cell w-[140px]">Timestamp</TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Action</TableHead>
                          <TableHead className="hidden sm:table-cell">Resource</TableHead>
                          <TableHead className="hidden md:table-cell">Details</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAuditLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell className="hidden lg:table-cell text-xs text-muted-foreground whitespace-nowrap">{log.timestamp}</TableCell>
                            <TableCell className="font-medium text-sm">{log.user}</TableCell>
                            <TableCell>
                              <Badge className={actionColorVariant[log.action] || ''}>{log.action}</Badge>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">{log.resource}</TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">{log.details}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-xs text-muted-foreground">
                            Showing 1–{filteredAuditLogs.length} of {filteredAuditLogs.length} logs
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Subscriptions Tab ─── */}
          {activeTab === 'subscriptions' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {subCards.map((card) => (
                  <Card key={card.label}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground sm:text-sm">{card.label}</p>
                          <p className="text-xl sm:text-2xl font-bold tracking-tight">{card.value}</p>
                        </div>
                        <div className={`rounded-lg p-2 ${card.bg}`}>
                          <card.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${card.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Revenue Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Monthly Revenue</CardTitle>
                  <CardDescription>Revenue breakdown by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `$${v}`} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="revenue" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Revenue ($)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Subscription Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">All Subscriptions</CardTitle>
                  <CardDescription>Detailed subscription information</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead className="hidden sm:table-cell">Status</TableHead>
                          <TableHead className="hidden md:table-cell">Amount</TableHead>
                          <TableHead className="hidden lg:table-cell">Start</TableHead>
                          <TableHead className="hidden lg:table-cell">End</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockSubscriptions.map((sub) => (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">{sub.user}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{sub.plan}</Badge>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge className={statusBadgeVariant[sub.status] || ''}>{sub.status}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm">{sub.amount}</TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{sub.start}</TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{sub.end}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-xs text-muted-foreground">
                            Showing 1–{mockSubscriptions.length} of {mockSubscriptions.length} subscriptions
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Settings Tab ─── */}
          {activeTab === 'settings' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">System Configuration</CardTitle>
                  <CardDescription>Manage platform-wide settings and preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* App Name */}
                  <div className="space-y-2">
                    <Label htmlFor="appName">App Name</Label>
                    <Input
                      id="appName"
                      value={settings.appName}
                      onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                      placeholder="Enter app name"
                    />
                  </div>

                  <Separator />

                  {/* Cricket Config */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Cricket Configuration</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="defaultOvers">Default Overs Per Innings</Label>
                        <Input
                          id="defaultOvers"
                          type="number"
                          value={settings.defaultOvers}
                          onChange={(e) => setSettings({ ...settings, defaultOvers: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="maxOversPerBowler">Max Overs Per Bowler</Label>
                        <Input
                          id="maxOversPerBowler"
                          type="number"
                          value={settings.maxOversPerBowler}
                          onChange={(e) => setSettings({ ...settings, maxOversPerBowler: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Feature Toggles */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Feature Toggles</h3>
                    <div className="space-y-4">
                      {[
                        { key: 'enableLiveScoring' as const, label: 'Live Scoring', desc: 'Enable real-time ball-by-ball scoring' },
                        { key: 'enableComments' as const, label: 'Comments', desc: 'Allow users to comment on matches' },
                        { key: 'enableSocialFeatures' as const, label: 'Social Features', desc: 'Enable follow, like, and social interactions' },
                        { key: 'enableNotifications' as const, label: 'Notifications', desc: 'Send push notifications for match events' },
                        { key: 'maintenanceMode' as const, label: 'Maintenance Mode', desc: 'Put the platform in maintenance mode' },
                      ].map((toggle) => (
                        <div key={toggle.key} className="flex items-center justify-between rounded-lg border p-3 sm:p-4">
                          <div className="space-y-0.5 pr-4">
                            <Label className="text-sm font-medium">{toggle.label}</Label>
                            <p className="text-xs text-muted-foreground">{toggle.desc}</p>
                          </div>
                          <Switch
                            checked={settings[toggle.key]}
                            onCheckedChange={(checked) => setSettings({ ...settings, [toggle.key]: checked })}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Save Button */}
                  <div className="flex justify-end">
                    <Button className="gap-2">
                      <Save className="h-4 w-4" />
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default AdminView;
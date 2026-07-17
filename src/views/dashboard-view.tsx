'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Swords,
  Radio,
  Users,
  User,
  Trophy,
  Eye,
  Calendar,
  MapPin,
  Clock,
  ChevronRight,
  Crown,
  Target,
  Flame,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAppStore } from '@/store/app-store';
import type { Match, PointsTableRowAPI, TournamentStatWithPlayer } from '@/lib/types';
import { MATCH_STATUS_COLORS } from '@/lib/constants';

// ─── Animation Variants ───────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

const cardHover = {
  scale: 1.02,
  transition: { duration: 0.2 },
};

// ─── Helper Functions ───────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(dateStr: string | undefined): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function formatOvers(overs: number): string {
  return overs.toFixed(1);
}

function getPlayerName(player?: { firstName: string; lastName: string; user?: { name: string } } | null): string {
  if (!player) return 'Unknown';
  return player.user?.name || `${player.firstName} ${player.lastName}`;
}

function getPlayerInitials(player?: { firstName: string; lastName: string; user?: { name: string } } | null): string {
  if (!player) return '?';
  const name = player.user?.name || `${player.firstName} ${player.lastName}`;
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// ─── Skeleton Components ───────────────────────────────────────────────────

function StatCardSkeleton() {
  return (
    <Card className="py-4">
      <CardContent className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

function LiveMatchCardSkeleton() {
  return (
    <Card className="min-w-[300px] shrink-0">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-12" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-9 w-20" />
      </CardContent>
    </Card>
  );
}

function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

// ─── Stat Card Component ────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  color?: string;
  index: number;
}

function StatCard({ icon, value, label, index }: StatCardProps) {
  return (
    <motion.div variants={itemVariants} whileHover={cardHover}>
      <Card className="py-4 hover:border-primary/30 transition-colors">
        <CardContent className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            {icon}
          </div>
          <div>
            <motion.p
              className="text-3xl font-bold tracking-tight"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 + 0.2, type: 'spring', stiffness: 200 }}
            >
              {value.toLocaleString()}
            </motion.p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Live Match Card Component ─────────────────────────────────────────────

interface LiveMatchCardProps {
  match: Match;
  onSelect: (id: string) => void;
}

function LiveMatchCard({ match, onSelect }: LiveMatchCardProps) {
  const battingTeam = match.homeScore > 0 ? match.homeTeam : match.awayTeam;
  const battingScore = match.homeScore > 0 ? match.homeScore : match.awayScore;
  const battingWickets = match.homeScore > 0 ? match.homeWickets : match.awayWickets;
  const battingOvers = match.homeScore > 0 ? match.homeOvers : match.awayOvers;

  return (
    <motion.div variants={itemVariants} whileHover={cardHover}>
      <Card className="min-w-[300px] shrink-0 border-red-500/30 bg-red-500/5 hover:border-red-500/50 transition-colors">
        <CardContent className="space-y-3 p-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Badge className="bg-red-500 text-white gap-1.5 px-2.5">
              <span className="inline-block h-2 w-2 rounded-full bg-white live-dot" />
              LIVE
            </Badge>
            {match.matchNumber && (
              <span className="text-xs text-muted-foreground">
                Match {match.matchNumber} {match.round && `· ${match.round}`}
              </span>
            )}
          </div>

          {/* Teams */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col items-center gap-1 text-center flex-1">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                  {match.homeTeam?.shortName || 'HM'}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-semibold truncate w-full">
                {match.homeTeam?.shortName || 'Home'}
              </span>
              <span className="text-lg font-bold">
                {match.homeScore}/{match.homeWickets}
              </span>
              <span className="text-xs text-muted-foreground">
                ({formatOvers(match.homeOvers)} ov)
              </span>
            </div>
            <span className="text-xs text-muted-foreground font-medium px-1">VS</span>
            <div className="flex flex-col items-center gap-1 text-center flex-1">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                  {match.awayTeam?.shortName || 'AW'}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-semibold truncate w-full">
                {match.awayTeam?.shortName || 'Away'}
              </span>
              <span className="text-lg font-bold">
                {match.awayScore}/{match.awayWickets}
              </span>
              <span className="text-xs text-muted-foreground">
                {match.awayScore > 0 ? `(${formatOvers(match.awayOvers)} ov)` : '(Yet to bat)'}
              </span>
            </div>
          </div>

          {/* Score info */}
          <Separator />
          <div className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {battingTeam?.shortName || 'Team'}
            </span>
            : {battingScore}/{battingWickets} ({formatOvers(battingOvers)} ov)
          </div>

          <Button
            size="sm"
            className="w-full"
            onClick={() => onSelect(match.id)}
          >
            <Eye className="h-3.5 w-3.5" />
            View Match
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Upcoming Match Row Component ──────────────────────────────────────────

interface UpcomingMatchRowProps {
  match: Match;
  index: number;
}

function UpcomingMatchRow({ match, index }: UpcomingMatchRowProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
        {match.matchNumber || index + 1}
      </div>
      <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-sm font-medium truncate">
            {match.homeTeam?.shortName}
          </span>
          <span className="text-xs text-muted-foreground">vs</span>
          <span className="text-sm font-medium truncate">
            {match.awayTeam?.shortName}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(match.scheduledDate)}
          </span>
          {match.scheduledTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(match.scheduledTime)}
            </span>
          )}
        </div>
      </div>
      {match.ground && (
        <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <MapPin className="h-3 w-3" />
          {match.ground.city}
        </span>
      )}
    </motion.div>
  );
}

// ─── Recent Result Card Component ──────────────────────────────────────────

interface RecentResultProps {
  match: Match;
}

function RecentResultCard({ match }: RecentResultProps) {
  const isHomeWinner = match.winnerId === match.homeTeamId;

  return (
    <motion.div variants={itemVariants}>
      <Card className="py-3 hover:border-primary/30 transition-colors">
        <CardContent className="flex items-center justify-between gap-3 p-4">
          <div className="flex flex-1 items-center gap-3 min-w-0">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                {match.homeTeam?.shortName || 'HM'}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-sm font-medium ${isHomeWinner ? 'text-primary font-bold' : ''}`}>
                  {match.homeTeam?.shortName}
                </span>
                <span className="text-xs text-muted-foreground">{match.homeScore}/{match.homeWickets}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`text-sm font-medium ${!isHomeWinner ? 'text-primary font-bold' : ''}`}>
                  {match.awayTeam?.shortName}
                </span>
                <span className="text-xs text-muted-foreground">{match.awayScore}/{match.awayWickets}</span>
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <Badge className={MATCH_STATUS_COLORS[match.status] || 'bg-gray-500 text-white'}>
              {match.status}
            </Badge>
            {match.resultDescription && (
              <p className="mt-1 text-xs text-muted-foreground max-w-[160px] truncate">
                {match.resultDescription}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Player Leader Card Component ─────────────────────────────────────────

interface LeaderCardProps {
  title: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  players: TournamentStatWithPlayer[];
}

function LeaderCard({ title, icon, color, bgColor, players }: LeaderCardProps) {
  return (
    <Card className="py-4">
      <CardHeader className="pb-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className={`flex h-8 w-8 items-center justify-center rounded-full ${bgColor} ${color}`}>
            {icon}
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-2">
        {players.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
        ) : (
          players.map((stat, idx) => (
            <motion.div
              key={stat.playerId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-3 rounded-lg border p-2.5"
            >
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                {idx + 1}
              </div>
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="text-[10px] font-bold">
                  {getPlayerInitials(stat.player)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{getPlayerName(stat.player)}</p>
                <p className="text-xs text-muted-foreground">
                  {title === 'Orange Cap' ? 'Runs' : 'Wickets'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-lg font-bold ${color}`}>{stat.value}</p>
              </div>
            </motion.div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard View ───────────────────────────────────────────────────

export default function DashboardView() {
  const { setCurrentView, setSelectedMatchId } = useAppStore();

  // ── State ──
  const [stats, setStats] = useState<{
    totalMatches: number;
    totalPlayers: number;
    totalTeams: number;
    totalTournaments: number;
    liveMatches: number;
  } | null>(null);
  const [recentResults, setRecentResults] = useState<Match[]>([]);
  const [liveMatches, setLiveMatches] = useState<Match[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);
  const [pointsTable, setPointsTable] = useState<PointsTableRowAPI[]>([]);
  const [tournamentName, setTournamentName] = useState<string>('');
  const [topBatsmen, setTopBatsmen] = useState<TournamentStatWithPlayer[]>([]);
  const [topBowlers, setTopBowlers] = useState<TournamentStatWithPlayer[]>([]);

  // ── Loading states ──
  const [statsLoading, setStatsLoading] = useState(true);
  const [liveLoading, setLiveLoading] = useState(true);
  const [upcomingLoading, setUpcomingLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [standingsLoading, setStandingsLoading] = useState(true);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  // ── Data Fetching ──

  const fetchDashboardStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const res = await fetch('/api/analytics/dashboard');
      if (!res.ok) throw new Error('Failed to fetch dashboard stats');
      const data = await res.json();
      setStats(data.stats);
      setRecentResults(data.recentResults || []);
    } catch {
      console.error('Error fetching dashboard stats');
    } finally {
      setStatsLoading(false);
      setResultsLoading(false);
    }
  }, []);

  const fetchLiveMatches = useCallback(async () => {
    try {
      setLiveLoading(true);
      const res = await fetch('/api/matches?status=LIVE');
      if (!res.ok) throw new Error('Failed to fetch live matches');
      const data = await res.json();
      setLiveMatches(data.matches || []);
    } catch {
      console.error('Error fetching live matches');
    } finally {
      setLiveLoading(false);
    }
  }, []);

  const fetchUpcomingMatches = useCallback(async () => {
    try {
      setUpcomingLoading(true);
      const res = await fetch('/api/matches?status=SCHEDULED');
      if (!res.ok) throw new Error('Failed to fetch upcoming matches');
      const data = await res.json();
      setUpcomingMatches(data.matches || []);
    } catch {
      console.error('Error fetching upcoming matches');
    } finally {
      setUpcomingLoading(false);
    }
  }, []);

  const fetchTournamentData = useCallback(async () => {
    try {
      setStandingsLoading(true);
      setLeaderboardLoading(true);
      const tRes = await fetch('/api/tournaments');
      if (!tRes.ok) throw new Error('Failed to fetch tournaments');
      const tData = await tRes.json();
      const tournaments = tData.tournaments || [];

      if (tournaments.length === 0) {
        setStandingsLoading(false);
        setLeaderboardLoading(false);
        return;
      }

      const firstTournament = tournaments[0];
      setTournamentName(firstTournament.name);

      // Fetch points table and stats in parallel
      const [ptRes, statRes] = await Promise.all([
        fetch(`/api/tournaments/${firstTournament.id}/points-table`),
        fetch(`/api/tournaments/${firstTournament.id}`),
      ]);

      if (ptRes.ok) {
        const ptData = await ptRes.json();
        setPointsTable(ptData.pointsTable || []);
      }

      if (statRes.ok) {
        const statData = await statRes.json();
        const allStats: TournamentStatWithPlayer[] = statData.tournament?.statistics || [];
        setTopBatsmen(
          allStats
            .filter((s) => s.category === 'RUNS')
            .sort((a, b) => b.value - a.value)
            .slice(0, 3)
        );
        setTopBowlers(
          allStats
            .filter((s) => s.category === 'WICKETS')
            .sort((a, b) => b.value - a.value)
            .slice(0, 3)
        );
      }
    } catch {
      console.error('Error fetching tournament data');
    } finally {
      setStandingsLoading(false);
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
    fetchLiveMatches();
    fetchUpcomingMatches();
    fetchTournamentData();
  }, [fetchDashboardStats, fetchLiveMatches, fetchUpcomingMatches, fetchTournamentData]);

  // ── Handlers ──

  const handleViewMatch = (matchId: string) => {
    setSelectedMatchId(matchId);
    setCurrentView('matches');
  };

  const handleViewAllStandings = () => {
    setCurrentView('tournaments');
  };

  // ── Render ──

  return (
    <motion.div
      className="space-y-6 p-4 md:p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s what&apos;s happening across your cricket platform.
        </p>
      </motion.div>

      {/* ── Top Stats Row ── */}
      <motion.div
        className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4"
        variants={containerVariants}
      >
        {statsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : stats ? (
          <>
            <StatCard
              icon={<Swords className="h-5 w-5" />}
              value={stats.totalMatches}
              label="Total Matches"
              index={0}
            />
            <StatCard
              icon={<Radio className="h-5 w-5" />}
              value={stats.liveMatches}
              label="Live Matches"
              index={1}
            />
            <StatCard
              icon={<Users className="h-5 w-5" />}
              value={stats.totalTeams}
              label="Total Teams"
              index={2}
            />
            <StatCard
              icon={<User className="h-5 w-5" />}
              value={stats.totalPlayers}
              label="Total Players"
              index={3}
            />
          </>
        ) : null}
      </motion.div>

      {/* ── Live Matches Section ── */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold">Live Matches</h2>
            {liveMatches.length > 0 && (
              <Badge variant="destructive" className="gap-1">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white live-dot" />
                {liveMatches.length}
              </Badge>
            )}
          </div>
        </div>

        {liveLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            <LiveMatchCardSkeleton />
            <LiveMatchCardSkeleton />
          </div>
        ) : liveMatches.length > 0 ? (
          <ScrollArea className="w-full pb-2">
            <div className="flex gap-4">
              {liveMatches.map((match) => (
                <LiveMatchCard
                  key={match.id}
                  match={match}
                  onSelect={handleViewMatch}
                />
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        ) : (
          <Card className="py-8">
            <CardContent className="flex flex-col items-center gap-2 text-center">
              <Radio className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No live matches right now</p>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* ── Two Column Layout: Upcoming + Recent Results ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Matches */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Upcoming Matches</h2>
          </div>

          {upcomingLoading ? (
            <Card className="py-3">
              <CardContent className="p-4">
                <TableSkeleton rows={4} />
              </CardContent>
            </Card>
          ) : upcomingMatches.length > 0 ? (
            <Card className="py-3">
              <CardContent className="space-y-2 p-3">
                {upcomingMatches.map((match, idx) => (
                  <UpcomingMatchRow key={match.id} match={match} index={idx} />
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card className="py-8">
              <CardContent className="flex flex-col items-center gap-2 text-center">
                <Calendar className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No upcoming matches scheduled</p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Recent Results */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Recent Results</h2>
          </div>

          {resultsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          ) : recentResults.length > 0 ? (
            <motion.div className="space-y-2" variants={containerVariants}>
              {recentResults.map((match) => (
                <RecentResultCard key={match.id} match={match} />
              ))}
            </motion.div>
          ) : (
            <Card className="py-8">
              <CardContent className="flex flex-col items-center gap-2 text-center">
                <Trophy className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No recent results</p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* ── Two Column: Standings + Leaderboard ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Tournament Standings */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Standings</h2>
              {tournamentName && (
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {tournamentName}
                </span>
              )}
            </div>
            <Button variant="ghost" size="sm" className="gap-1 text-primary" onClick={handleViewAllStandings}>
              View All
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {standingsLoading ? (
            <Card className="py-3">
              <CardContent className="p-4">
                <TableSkeleton rows={3} />
              </CardContent>
            </Card>
          ) : pointsTable.length > 0 ? (
            <Card className="py-3 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead className="text-center">M</TableHead>
                    <TableHead className="text-center hidden sm:table-cell">W</TableHead>
                    <TableHead className="text-center hidden sm:table-cell">L</TableHead>
                    <TableHead className="text-center font-bold">Pts</TableHead>
                    <TableHead className="text-right text-xs hidden md:table-cell">NRR</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pointsTable.slice(0, 5).map((row, idx) => (
                    <TableRow key={row.teamId}>
                      <TableCell className="font-medium">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          idx === 0 ? 'bg-amber-500/20 text-amber-600' :
                          idx === 1 ? 'bg-gray-400/20 text-gray-500' :
                          idx === 2 ? 'bg-orange-500/20 text-orange-600' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {idx + 1}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                              {row.shortName || row.teamName.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm truncate max-w-[120px]">
                            {row.shortName || row.teamName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-sm">{row.matches}</TableCell>
                      <TableCell className="text-center text-sm hidden sm:table-cell">{row.won}</TableCell>
                      <TableCell className="text-center text-sm hidden sm:table-cell">{row.lost}</TableCell>
                      <TableCell className="text-center font-bold text-primary">{row.points}</TableCell>
                      <TableCell className={`text-right text-xs hidden md:table-cell ${
                        row.nrr > 0 ? 'text-primary' : row.nrr < 0 ? 'text-destructive' : 'text-muted-foreground'
                      }`}>
                        {row.nrr > 0 ? '+' : ''}{row.nrr.toFixed(3)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <Card className="py-8">
              <CardContent className="flex flex-col items-center gap-2 text-center">
                <Trophy className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No standings data available</p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Player Leaderboard */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-2 mb-3">
            <Flame className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Player Leaderboard</h2>
          </div>

          {leaderboardLoading ? (
            <div className="space-y-4">
              <StatCardSkeleton />
              <StatCardSkeleton />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Orange Cap */}
              <LeaderCard
                title="Orange Cap"
                icon={<Crown className="h-4 w-4" />}
                color="text-amber-500"
                bgColor="bg-amber-500/10"
                players={topBatsmen}
              />
              {/* Purple Cap */}
              <LeaderCard
                title="Purple Cap"
                icon={<Target className="h-4 w-4" />}
                color="text-purple-500"
                bgColor="bg-purple-500/10"
                players={topBowlers}
              />
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

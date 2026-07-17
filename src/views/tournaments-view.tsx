'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  MapPin,
  Calendar,
  Users,
  Swords,
  Plus,
  Eye,
  Medal,
  Target,
  Flame,
  Zap,
  Shield,
  Clock,
  IndianRupee,
  ChevronRight,
  CircleDot,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAppStore } from '@/store/app-store';
import { MATCH_STATUS_COLORS, PLAYER_ROLE_COLORS } from '@/lib/constants';
import type { TournamentFormat, TournamentStatus } from '@/lib/types';

// ─── Types ────────────────────────────────────────────────────────────────

interface TournamentListItem {
  id: string;
  name: string;
  shortName?: string;
  format: TournamentFormat;
  startDate: string;
  endDate?: string;
  city?: string;
  country?: string;
  status: TournamentStatus;
  prizePool?: number;
  teamCount: number;
  description?: string;
  owner?: { id: string; name: string; avatar?: string };
  ground?: { id: string; name: string; city: string };
  isPublished?: boolean;
  oversPerInnings?: number;
}

interface TournamentMatch {
  id: string;
  matchNumber?: number;
  round?: string;
  scheduledDate: string;
  status: string;
  result?: string;
  resultDescription?: string;
  homeScore: number;
  homeWickets: number;
  homeOvers: number;
  awayScore: number;
  awayWickets: number;
  awayOvers: number;
  homeTeam: { id: string; name: string; shortName?: string };
  awayTeam: { id: string; name: string; shortName?: string };
  winner?: { id: string; name: string; shortName?: string };
  group?: { id: string; name: string };
}

interface TournamentGroup {
  id: string;
  name: string;
  description?: string;
  teams: {
    id: string;
    seed?: number;
    team: { id: string; name: string; shortName?: string };
  }[];
}

interface TournamentStat {
  id: string;
  playerId: string;
  category: string;
  value: number;
  rank?: number;
  player?: {
    id: string;
    firstName: string;
    lastName: string;
    photo?: string;
    primaryRole: string;
    user?: { name: string; avatar?: string };
  };
}

interface TournamentDetail extends TournamentListItem {
  description?: string;
  ownerId: string;
  groups: TournamentGroup[];
  matches: TournamentMatch[];
  statistics: TournamentStat[];
  _count: { teams: number; matches: number; groups: number; awards: number };
}

interface PointsTableRow {
  teamId: string;
  teamName: string;
  shortName: string | null;
  logo: string | null;
  matches: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  nrr: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────

const TOURNAMENT_STATUS_COLORS: Record<string, string> = {
  LIVE: 'bg-red-500 text-white',
  UPCOMING: 'bg-yellow-500 text-black',
  COMPLETED: 'bg-emerald-500 text-white',
  CANCELLED: 'bg-gray-500 text-white',
};

const FORMAT_LABELS: Record<string, string> = {
  LEAGUE: 'League',
  KNOCKOUT: 'Knockout',
  ROUND_ROBIN: 'Round Robin',
  SUPER_LEAGUE: 'Super League',
  DOUBLE_ELIMINATION: 'Double Elimination',
};

const STAT_CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  RUNS: Target,
  WICKETS: Swords,
  SIXES: Zap,
  ECONOMY: Shield,
  FOURS: CircleDot,
  STRIKE_RATE: Flame,
};

const STAT_CATEGORY_LABELS: Record<string, string> = {
  RUNS: 'Orange Cap (Most Runs)',
  WICKETS: 'Purple Cap (Most Wickets)',
  SIXES: 'Most Sixes',
  ECONOMY: 'Best Economy',
  FOURS: 'Most Fours',
  STRIKE_RATE: 'Best Strike Rate',
};

function formatPrize(amount: number | undefined | null): string {
  if (!amount) return '—';
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function scoreString(score: number, wickets: number, overs: number): string {
  if (score === 0 && wickets === 0 && overs === 0) return 'Yet to bat';
  return `${score}/${wickets} (${overs})`;
}

function statusBadgeClass(status: string): string {
  return TOURNAMENT_STATUS_COLORS[status] || MATCH_STATUS_COLORS[status] || 'bg-gray-500 text-white';
}

function statusLabel(status: string): string {
  return status.replace(/_/g, ' ').charAt(0) + status.replace(/_/g, ' ').slice(1).toLowerCase();
}

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

// ─── Animation variants ──────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

// ─── Skeleton loaders ────────────────────────────────────────────────────

function TournamentsListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4 md:p-5">
            <div className="flex items-start gap-4">
              <Skeleton className="h-14 w-14 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <div className="flex gap-2 mt-1">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-8 w-20 shrink-0" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TournamentDetailSkeleton() {
  return (
    <div className="space-y-5 p-1">
      <div className="space-y-2">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
      <Separator />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

// ─── Create Tournament Dialog ─────────────────────────────────────────────

function CreateTournamentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [form, setForm] = useState({
    name: '',
    shortName: '',
    format: 'LEAGUE' as TournamentFormat,
    oversPerInnings: '20',
    startDate: '',
    endDate: '',
    city: '',
    prizePool: '',
    description: '',
  });

  const update = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create Tournament
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="t-name">Tournament Name *</Label>
            <Input
              id="t-name"
              placeholder="e.g. Premier League 2025"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="t-short">Short Name</Label>
              <Input
                id="t-short"
                placeholder="e.g. PL 2025"
                value={form.shortName}
                onChange={(e) => update('shortName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-format">Format</Label>
              <Select value={form.format} onValueChange={(v) => update('format', v)}>
                <SelectTrigger id="t-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FORMAT_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="t-overs">Overs per Innings</Label>
              <Input
                id="t-overs"
                type="number"
                placeholder="20"
                value={form.oversPerInnings}
                onChange={(e) => update('oversPerInnings', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-city">City</Label>
              <Input
                id="t-city"
                placeholder="e.g. Mumbai"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="t-start">Start Date</Label>
              <Input
                id="t-start"
                type="date"
                value={form.startDate}
                onChange={(e) => update('startDate', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-end">End Date</Label>
              <Input
                id="t-end"
                type="date"
                value={form.endDate}
                onChange={(e) => update('endDate', e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="t-prize">Prize Pool (₹)</Label>
            <Input
              id="t-prize"
              type="number"
              placeholder="e.g. 5000000"
              value={form.prizePool}
              onChange={(e) => update('prizePool', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="t-desc">Description</Label>
            <textarea
              id="t-desc"
              placeholder="Tournament details..."
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>
          <Button className="w-full" disabled={!form.name.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Create Tournament
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Tournament Card ──────────────────────────────────────────────────────

function TournamentCard({
  tournament,
  onSelect,
}: {
  tournament: TournamentListItem;
  onSelect: (id: string) => void;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-300 cursor-pointer">
        <CardContent className="p-4 md:p-5">
          <div className="flex items-start gap-4">
            {/* Trophy icon placeholder */}
            <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <Trophy className="h-7 w-7 text-primary" />
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                    {tournament.name}
                  </h3>
                  {tournament.shortName && (
                    <p className="text-xs text-muted-foreground">{tournament.shortName}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-[10px]">
                  {FORMAT_LABELS[tournament.format] || tournament.format}
                </Badge>
                <Badge className={`text-[10px] ${statusBadgeClass(tournament.status)}`}>
                  {tournament.status === 'LIVE' && (
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-white mr-1.5 animate-pulse" />
                  )}
                  {statusLabel(tournament.status)}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {tournament.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {tournament.city}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatShortDate(tournament.startDate)}
                  {tournament.endDate && ` — ${formatShortDate(tournament.endDate)}`}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {tournament.teamCount} teams
                </span>
                {tournament.prizePool != null && tournament.prizePool > 0 && (
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <IndianRupee className="h-3 w-3" />
                    {formatPrize(tournament.prizePool)}
                  </span>
                )}
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => onSelect(tournament.id)}
              className="shrink-0 gap-1.5 text-xs"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Details</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Points Table ─────────────────────────────────────────────────────────

function PointsTableSection({ tournamentId }: { tournamentId: string }) {
  const [pointsTable, setPointsTable] = useState<PointsTableRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/tournaments/${tournamentId}/points-table`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setPointsTable(data.pointsTable || []);
          setLoading(false);
        }
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tournamentId]);

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (pointsTable.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No points table data available yet.
      </p>
    );
  }

  return (
    <div className="rounded-lg border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="w-10 text-center text-xs">#</TableHead>
            <TableHead className="text-xs">Team</TableHead>
            <TableHead className="text-center text-xs">M</TableHead>
            <TableHead className="text-center text-xs">W</TableHead>
            <TableHead className="text-center text-xs">L</TableHead>
            <TableHead className="text-center text-xs hidden sm:table-cell">T</TableHead>
            <TableHead className="text-center text-xs hidden sm:table-cell">NR</TableHead>
            <TableHead className="text-center text-xs font-bold">Pts</TableHead>
            <TableHead className="text-center text-xs hidden md:table-cell">NRR</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pointsTable.map((row, idx) => (
            <TableRow
              key={row.teamId}
              className={idx === 0 ? 'bg-emerald-500/5' : 'hover:bg-muted/30'}
            >
              <TableCell className="text-center text-xs font-medium text-muted-foreground">
                {idx === 0 && <Medal className="h-4 w-4 text-amber-500 mx-auto" />}
                {idx === 1 && <Medal className="h-4 w-4 text-gray-400 mx-auto" />}
                {idx === 2 && <Medal className="h-4 w-4 text-amber-700 mx-auto" />}
                {idx > 2 && idx + 1}
              </TableCell>
              <TableCell>
                <span className="text-sm font-medium">
                  {row.shortName || row.teamName}
                </span>
              </TableCell>
              <TableCell className="text-center text-sm">{row.matches}</TableCell>
              <TableCell className="text-center text-sm text-emerald-600 font-medium">{row.won}</TableCell>
              <TableCell className="text-center text-sm text-red-500">{row.lost}</TableCell>
              <TableCell className="text-center text-sm hidden sm:table-cell">{row.tied}</TableCell>
              <TableCell className="text-center text-sm hidden sm:table-cell">{row.noResult}</TableCell>
              <TableCell className="text-center text-sm font-bold">{row.points}</TableCell>
              <TableCell
                className={`text-center text-sm font-mono font-medium hidden md:table-cell ${
                  row.nrr > 0
                    ? 'text-emerald-600'
                    : row.nrr < 0
                    ? 'text-red-500'
                    : 'text-muted-foreground'
                }`}
              >
                {row.nrr > 0 ? '+' : ''}
                {row.nrr.toFixed(3)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ─── Matches Section ──────────────────────────────────────────────────────

function MatchesSection({ matches }: { matches: TournamentMatch[] }) {
  // Group by round
  const grouped = useMemo(() => {
    if (matches.length === 0) return {};
    const groups: Record<string, TournamentMatch[]> = {};
    for (const m of matches) {
      const key = m.round || 'Other';
      if (!groups[key]) groups[key] = [];
      groups[key].push(m);
    }
    return groups;
  }, [matches]);

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([round, roundMatches]) => (
        <div key={round}>
          <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-2">
            <ChevronRight className="h-3 w-3" />
            {round.replace(/_/g, ' ')}
          </h4>
          <div className="space-y-2">
            {roundMatches.map((match) => (
              <Card key={match.id} className="p-3">
                <div className="flex items-center gap-3">
                  {/* Match number */}
                  <div className="text-center shrink-0 w-10">
                    <p className="text-xs font-bold text-primary">
                      #{match.matchNumber || '—'}
                    </p>
                  </div>

                  {/* Teams and score */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">
                        {match.homeTeam.shortName || match.homeTeam.name}
                      </span>
                      {match.homeScore > 0 && (
                        <span className="text-sm font-mono shrink-0">
                          {scoreString(match.homeScore, match.homeWickets, match.homeOvers)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-muted-foreground truncate">
                        {match.awayTeam.shortName || match.awayTeam.name}
                      </span>
                      {match.awayScore > 0 && (
                        <span className="text-sm font-mono text-muted-foreground shrink-0">
                          {scoreString(match.awayScore, match.awayWickets, match.awayOvers)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status / Result */}
                  <div className="shrink-0 text-right">
                    <Badge className={`text-[10px] ${MATCH_STATUS_COLORS[match.status] || 'bg-gray-500 text-white'}`}>
                      {match.status === 'LIVE' && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-white mr-1 animate-pulse" />
                      )}
                      {statusLabel(match.status)}
                    </Badge>
                    {match.resultDescription && match.status === 'COMPLETED' && (
                      <p className="text-[10px] text-muted-foreground mt-1 max-w-[160px] truncate">
                        {match.resultDescription}
                      </p>
                    )}
                  </div>
                </div>

                {/* Date */}
                <div className="flex items-center gap-1 mt-1.5 text-[10px] text-muted-foreground ml-[52px]">
                  <Clock className="h-2.5 w-2.5" />
                  {formatShortDate(match.scheduledDate)}
                  {match.group && (
                    <>
                      <span className="mx-1">•</span>
                      Group {match.group.name}
                    </>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Leaderboard Section ──────────────────────────────────────────────────

function LeaderboardSection({ statistics }: { statistics: TournamentStat[] }) {
  const grouped = useMemo(() => {
    const map: Record<string, TournamentStat[]> = {};
    for (const stat of statistics) {
      if (!map[stat.category]) map[stat.category] = [];
      map[stat.category].push(stat);
    }
    // Sort each group by value desc and take top 3
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => b.value - a.value);
      map[key] = map[key].slice(0, 3);
    }
    return map;
  }, [statistics]);

  if (Object.keys(grouped).length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No statistics available yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Object.entries(grouped).map(([category, stats]) => {
        const IconComp = STAT_CATEGORY_ICONS[category] || Target;
        const catLabel = STAT_CATEGORY_LABELS[category] || category.replace(/_/g, ' ');

        return (
          <Card key={category} className="overflow-hidden">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <IconComp className="h-4 w-4 text-primary" />
                {catLabel}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {stats.map((stat, idx) => {
                const playerName = stat.player
                  ? `${stat.player.firstName} ${stat.player.lastName}`
                  : 'Unknown';
                const rankColors = ['text-amber-500', 'text-gray-400', 'text-amber-700'];
                const rankBgs = ['bg-amber-500/10', 'bg-gray-400/10', 'bg-amber-700/10'];

                return (
                  <div
                    key={stat.id}
                    className={`flex items-center gap-3 rounded-lg p-2 ${
                      idx === 0 ? rankBgs[0] : ''
                    }`}
                  >
                    <div className="flex items-center justify-center w-6 shrink-0">
                      {idx < 3 ? (
                        <Medal className={`h-5 w-5 ${rankColors[idx]}`} />
                      ) : (
                        <span className="text-xs font-bold text-muted-foreground">
                          #{idx + 1}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{playerName}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-primary">
                        {category === 'ECONOMY'
                          ? stat.value.toFixed(1)
                          : stat.value.toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ─── Tournament Detail Dialog ─────────────────────────────────────────────

function TournamentDetailDialog({
  tournamentId,
  open,
  onOpenChange,
}: {
  tournamentId: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [tournament, setTournament] = useState<TournamentDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!tournamentId || !open) return;
    let cancelled = false;
    fetch(`/api/tournaments/${tournamentId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setTournament(data.tournament || null);
          setLoading(false);
        }
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tournamentId, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] p-0">
        <ScrollArea className="h-[85vh]">
          {loading && <div className="p-6">{<TournamentDetailSkeleton />}</div>}

          {!loading && tournament && (
            <div className="p-6 space-y-5">
              {/* Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-bold">{tournament.name}</h2>
                      <Badge
                        className={`text-[10px] ${statusBadgeClass(tournament.status)}`}
                      >
                        {tournament.status === 'LIVE' && (
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-white mr-1 animate-pulse" />
                        )}
                        {statusLabel(tournament.status)}
                      </Badge>
                    </div>
                    {tournament.shortName && (
                      <p className="text-sm text-muted-foreground">{tournament.shortName}</p>
                    )}
                  </div>
                  {tournament.prizePool != null && tournament.prizePool > 0 && (
                    <Badge variant="outline" className="shrink-0 gap-1 text-sm font-semibold">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {formatPrize(tournament.prizePool)}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Swords className="h-3 w-3" />
                    {FORMAT_LABELS[tournament.format] || tournament.format}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(tournament.startDate)}
                    {tournament.endDate && ` — ${formatDate(tournament.endDate)}`}
                  </span>
                  {tournament.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {tournament.city}
                    </span>
                  )}
                  {tournament.owner && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Organized by {tournament.owner.name}
                    </span>
                  )}
                </div>

                {tournament.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                    {tournament.description}
                  </p>
                )}
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold text-primary">
                    {tournament._count?.teams ?? tournament.teamCount ?? 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Teams</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold">
                    {tournament._count?.matches ?? 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Matches</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold">
                    {tournament._count?.groups ?? 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Groups</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold">{tournament.oversPerInnings || 20}</p>
                  <p className="text-[10px] text-muted-foreground">Overs</p>
                </Card>
              </div>

              <Separator />

              {/* Groups Section */}
              {tournament.groups && tournament.groups.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Groups
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tournament.groups.map((group) => (
                      <Card key={group.id} className="p-3">
                        <h4 className="text-sm font-semibold mb-2">
                          Group {group.name}
                        </h4>
                        <div className="space-y-1.5">
                          {group.teams.map((tt) => (
                            <div
                              key={tt.id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <span className="text-xs text-muted-foreground w-5">
                                {tt.seed || '—'}
                              </span>
                              <span className="truncate">
                                {tt.team.shortName || tt.team.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabs: Points Table | Matches | Leaderboard */}
              <Tabs defaultValue="points" className="w-full">
                <TabsList className="w-full grid grid-cols-3">
                  <TabsTrigger value="points" className="text-xs">
                    Points Table
                  </TabsTrigger>
                  <TabsTrigger value="matches" className="text-xs">
                    Matches ({tournament.matches.length})
                  </TabsTrigger>
                  <TabsTrigger value="leaderboard" className="text-xs">
                    Leaderboard
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="points" className="mt-4">
                  <PointsTableSection tournamentId={tournament.id} />
                </TabsContent>

                <TabsContent value="matches" className="mt-4">
                  <MatchesSection matches={tournament.matches} />
                </TabsContent>

                <TabsContent value="leaderboard" className="mt-4">
                  <LeaderboardSection statistics={tournament.statistics} />
                </TabsContent>
              </Tabs>
            </div>
          )}

          {!loading && !tournament && (
            <div className="text-center py-16 text-muted-foreground p-6">
              <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Tournament not found.</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Tournaments View ────────────────────────────────────────────────

export default function TournamentsView() {
  const { selectedTournamentId, setSelectedTournamentId } = useAppStore();
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchTournaments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tournaments');
      const data = await res.json();
      setTournaments(data.tournaments || []);
    } catch {
      setTournaments([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const res = await fetch('/api/tournaments');
        const data = await res.json();
        if (!cancelled) setTournaments(data.tournaments || []);
      } catch { if (!cancelled) setTournaments([]); }
      if (!cancelled) setLoading(false);
    };
    fetchData();
    return () => { cancelled = true; };
  }, []);

  const handleSelectTournament = (id: string) => {
    setSelectedTournamentId(id);
    setDetailOpen(true);
  };

  const handleDetailOpenChange = (open: boolean) => {
    setDetailOpen(open);
    if (!open) setSelectedTournamentId(null);
  };

  // Sort: LIVE first, then UPCOMING, then COMPLETED, then CANCELLED
  const sorted = useMemo(() => {
    const statusOrder: Record<string, number> = {
      LIVE: 0,
      UPCOMING: 1,
      COMPLETED: 2,
      CANCELLED: 3,
    };
    return [...tournaments].sort(
      (a, b) =>
        (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9) ||
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );
  }, [tournaments]);

  // Counts
  const counts = useMemo(() => {
    const c = { live: 0, upcoming: 0, completed: 0, total: tournaments.length };
    for (const t of tournaments) {
      if (t.status === 'LIVE') c.live++;
      else if (t.status === 'UPCOMING') c.upcoming++;
      else if (t.status === 'COMPLETED') c.completed++;
    }
    return c;
  }, [tournaments]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            Tournaments
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Browse and manage cricket tournaments
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2 w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Create Tournament
        </Button>
      </div>

      {/* Summary badges */}
      {!loading && tournaments.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs gap-1">
            {counts.total} Total
          </Badge>
          {counts.live > 0 && (
            <Badge className="text-xs bg-red-500 text-white gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              {counts.live} Live
            </Badge>
          )}
          {counts.upcoming > 0 && (
            <Badge className="text-xs bg-yellow-500 text-black gap-1">
              {counts.upcoming} Upcoming
            </Badge>
          )}
          {counts.completed > 0 && (
            <Badge className="text-xs bg-emerald-500 text-white gap-1">
              {counts.completed} Completed
            </Badge>
          )}
        </div>
      )}

      {/* Content */}
      {loading && <TournamentsListSkeleton />}

      {!loading && sorted.length === 0 && (
        <motion.div
          className="text-center py-16 text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No tournaments found.</p>
        </motion.div>
      )}

      {!loading && sorted.length > 0 && (
        <motion.div
          className="space-y-3"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {sorted.map((t) => (
            <TournamentCard key={t.id} tournament={t} onSelect={handleSelectTournament} />
          ))}
        </motion.div>
      )}

      {/* Dialogs */}
      <TournamentDetailDialog
        tournamentId={selectedTournamentId}
        open={detailOpen}
        onOpenChange={handleDetailOpenChange}
      />
      <CreateTournamentDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
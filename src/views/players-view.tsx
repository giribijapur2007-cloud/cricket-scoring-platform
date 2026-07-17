'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Search,
  Medal,
  TrendingUp,
  TrendingDown,
  Swords,
  Shield,
  Activity,
  Star,
  Heart,
  Eye,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useAppStore } from '@/store/app-store';
import { PLAYER_ROLE_COLORS } from '@/lib/constants';

// ─── Types ────────────────────────────────────────────────────────────────

interface PlayerListItem {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  battingStyle: string;
  bowlingStyle?: string;
  bowlingArm?: string;
  primaryRole: string;
  battingHand?: string;
  rank?: number;
  followersCount: number;
  followingCount: number;
  user?: { id: string; name: string; email: string; avatar?: string };
}

interface PlayerTeam {
  id: string;
  battingOrder?: number;
  bowlingOrder?: number;
  role: string;
  jerseyNumber?: number;
  team: {
    id: string;
    name: string;
    shortName?: string;
    logo?: string;
    jerseyColor?: string;
  };
}

interface PlayerDetail extends PlayerListItem {
  dateOfBirth?: string;
  gender?: string;
  photo?: string;
  height?: number;
  weight?: number;
  bio?: string;
  teams: PlayerTeam[];
}

type RoleFilter = 'ALL' | 'BATSMAN' | 'BOWLER' | 'ALLROUNDER' | 'WICKETKEEPER';

// ─── Helpers ──────────────────────────────────────────────────────────────

function getInitials(first: string, last: string): string {
  return ((first[0] || '') + (last[0] || '')).toUpperCase();
}

function fullName(p: { firstName: string; lastName: string }): string {
  return `${p.firstName} ${p.lastName}`;
}

function formatBattingStyle(style: string, hand?: string): string {
  const handLabel = hand === 'LEFT' ? 'Left-hand' : 'Right-hand';
  const styleLabel = style.replace(/_/g, ' ').toLowerCase();
  return hand ? `${handLabel} ${styleLabel}` : styleLabel;
}

function roleBadgeClass(role: string): string {
  return PLAYER_ROLE_COLORS[role] || 'bg-gray-500/10 text-gray-600';
}

function roleLabel(role: string): string {
  const map: Record<string, string> = {
    BATSMAN: 'Batsman',
    BOWLER: 'Bowler',
    ALLROUNDER: 'All-rounder',
    WICKETKEEPER: 'Wicket-keeper',
  };
  return map[role] || role;
}

function roleColorHex(role: string): string {
  const map: Record<string, string> = {
    BATSMAN: '#f59e0b',
    BOWLER: '#ef4444',
    ALLROUNDER: '#10b981',
    WICKETKEEPER: '#a855f7',
  };
  return map[role] || '#6b7280';
}

function formatFollowers(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

// ─── Animation variants ──────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

// ─── Skeleton loaders ────────────────────────────────────────────────────

function PlayersGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
            <div className="flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PlayerProfileSkeleton() {
  return (
    <div className="space-y-5 p-1">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
      <Separator />
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

// ─── Player Card ──────────────────────────────────────────────────────────

function PlayerCard({
  player,
  onSelect,
}: {
  player: PlayerListItem;
  onSelect: (id: string) => void;
}) {
  const color = roleColorHex(player.primaryRole);
  const name = fullName(player);

  return (
    <motion.div variants={itemVariants}>
      <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div
              className="h-12 w-12 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm"
              style={{ backgroundColor: color }}
            >
              {getInitials(player.firstName, player.lastName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                  {name}
                </h3>
                {player.rank && player.rank <= 3 && (
                  <Medal
                    className={`h-4 w-4 shrink-0 ${
                      player.rank === 1
                        ? 'text-amber-500'
                        : player.rank === 2
                        ? 'text-gray-400'
                        : 'text-amber-700'
                    }`}
                  />
                )}
              </div>
              <Badge variant="secondary" className={`text-[10px] mt-1 ${roleBadgeClass(player.primaryRole)}`}>
                {roleLabel(player.primaryRole)}
              </Badge>
            </div>
            {player.rank && player.rank > 3 && (
              <span className="text-xs font-mono font-bold text-muted-foreground">
                #{player.rank}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              {player.battingHand === 'LEFT' ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <TrendingUp className="h-3 w-3" />
              )}
              {formatBattingStyle(player.battingStyle, player.battingHand)}
            </p>
            {player.bowlingStyle && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Swords className="h-3 w-3" />
                {player.bowlingStyle.replace(/_/g, ' ')}
                {player.bowlingArm ? ` (${player.bowlingArm[0]}.arm)` : ''}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {formatFollowers(player.followersCount)}
            </span>
            <Button size="sm" variant="outline" onClick={() => onSelect(player.id)} className="gap-1.5 text-xs">
              <Eye className="h-3.5 w-3.5" />
              View Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Player Profile Sheet ─────────────────────────────────────────────────

function PlayerProfileSheet({
  playerId,
  open,
  onOpenChange,
}: {
  playerId: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [player, setPlayer] = useState<PlayerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!playerId || !open) return;
    let cancelled = false;
    fetch(`/api/players/${playerId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setPlayer(data.player || null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [playerId, open]);

  const radarData = useMemo(() => {
    if (!player) return [];
    const role = player.primaryRole;
    const base: Record<string, Record<string, number>> = {
      BATSMAN: { Batting: 88, Bowling: 25, Fielding: 72, Fitness: 80, Experience: 85 },
      BOWLER: { Batting: 30, Bowling: 90, Fielding: 68, Fitness: 82, Experience: 78 },
      ALLROUNDER: { Batting: 75, Bowling: 72, Fielding: 78, Fitness: 85, Experience: 80 },
      WICKETKEEPER: { Batting: 80, Bowling: 20, Fielding: 92, Fitness: 75, Experience: 83 },
    };
    const values = base[role] || base.BATSMAN;
    return Object.entries(values).map(([key, value]) => ({
      stat: key,
      value,
      fullMark: 100,
    }));
  }, [player]);

  const chartConfig = {
    value: { label: 'Rating', color: '#10b981' },
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>Player Profile</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-full">
          {loading && <PlayerProfileSkeleton />}
          {!loading && player && (
            <div className="space-y-5 p-5">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div
                  className="h-20 w-20 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-lg"
                  style={{ backgroundColor: roleColorHex(player.primaryRole) }}
                >
                  {getInitials(player.firstName, player.lastName)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold">{fullName(player)}</h2>
                    {player.rank && (
                      <Badge
                        variant={player.rank <= 3 ? 'default' : 'secondary'}
                        className={player.rank <= 3 ? 'bg-amber-500 text-white' : ''}
                      >
                        <Medal className="h-3 w-3 mr-1" />
                        Rank #{player.rank}
                      </Badge>
                    )}
                  </div>
                  <Badge
                    variant="secondary"
                    className={`mt-1.5 ${roleBadgeClass(player.primaryRole)}`}
                  >
                    {roleLabel(player.primaryRole)}
                  </Badge>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      {player.battingHand === 'LEFT' ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : (
                        <TrendingUp className="h-3 w-3" />
                      )}
                      {formatBattingStyle(player.battingStyle, player.battingHand)}
                    </span>
                    {player.bowlingStyle && (
                      <span className="flex items-center gap-1">
                        <Swords className="h-3 w-3" />
                        {player.bowlingStyle.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {player.followersCount.toLocaleString()} followers
                    </span>
                  </div>
                </div>
              </div>

              {player.bio && (
                <p className="text-sm text-muted-foreground leading-relaxed">{player.bio}</p>
              )}

              <Separator />

              {/* Stats Section */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Career Stats
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: 'Matches', value: '45' },
                    { label: 'Runs', value: '1,250' },
                    { label: 'Average', value: '35.7' },
                    { label: 'Strike Rate', value: '142.5' },
                  ].map((s) => (
                    <Card key={s.label} className="p-3 text-center">
                      <p className="text-lg font-bold text-primary">{s.value}</p>
                      <p className="text-[10px] text-muted-foreground leading-tight">{s.label}</p>
                    </Card>
                  ))}
                </div>
                {player.primaryRole !== 'BATSMAN' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                    {[
                      { label: 'Wickets', value: '12' },
                      { label: 'Economy', value: '7.2' },
                      { label: 'Best Bowling', value: '3/24' },
                    ].map((s) => (
                      <Card key={s.label} className="p-3 text-center">
                        <p className="text-lg font-bold text-amber-500">{s.value}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight">{s.label}</p>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Teams */}
              {player.teams.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    Teams
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {player.teams.map((tp) => (
                      <Card
                        key={tp.id}
                        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:shadow-sm transition-shadow"
                      >
                        <div
                          className="h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                          style={{ backgroundColor: tp.team.jerseyColor || '#059669' }}
                        >
                          {tp.team.shortName || getInitials(player.firstName, player.lastName)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{tp.team.name}</p>
                          {tp.jerseyNumber && (
                            <p className="text-[10px] text-muted-foreground">
                              #{tp.jerseyNumber}
                            </p>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Radar Chart */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  Performance Radar
                </h3>
                <Card className="p-4">
                  <ChartContainer config={chartConfig} className="h-[280px] w-full">
                    <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                      <PolarGrid strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="stat"
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Radar
                        name="Rating"
                        dataKey="value"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ChartContainer>
                </Card>
              </div>
            </div>
          )}
          {!loading && !player && (
            <div className="text-center py-16 text-muted-foreground p-5">
              <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Player not found.</p>
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

// ─── Main Players View ────────────────────────────────────────────────────

const ROLE_FILTERS: { key: RoleFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'BATSMAN', label: 'Batsman' },
  { key: 'BOWLER', label: 'Bowler' },
  { key: 'ALLROUNDER', label: 'All-rounder' },
  { key: 'WICKETKEEPER', label: 'Wicket-keeper' },
];

export default function PlayersView() {
  const { selectedPlayerId, setSelectedPlayerId } = useAppStore();
  const [players, setPlayers] = useState<PlayerListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [profileOpen, setProfileOpen] = useState(false);

  const fetchPlayers = useCallback(() => {
    const url =
      roleFilter !== 'ALL' ? `/api/players?role=${roleFilter}` : '/api/players';
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setPlayers(data.players || []);
        setLoading(false);
      })
      .catch(() => {
        setPlayers([]);
        setLoading(false);
      });
  }, [roleFilter]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  const handleSelectPlayer = (id: string) => {
    setSelectedPlayerId(id);
    setProfileOpen(true);
  };

  const handleProfileOpenChange = (open: boolean) => {
    setProfileOpen(open);
    if (!open) setSelectedPlayerId(null);
  };

  const filteredPlayers = useMemo(() => {
    if (!search) return players;
    const q = search.toLowerCase();
    return players.filter(
      (p) =>
        p.firstName.toLowerCase().includes(q) ||
        p.lastName.toLowerCase().includes(q) ||
        fullName(p).toLowerCase().includes(q)
    );
  }, [players, search]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <User className="h-6 w-6 text-primary" />
          Players
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Browse and explore player profiles
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {ROLE_FILTERS.map((rf) => (
            <Button
              key={rf.key}
              variant={roleFilter === rf.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRoleFilter(rf.key)}
              className="text-xs h-8"
            >
              {rf.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading && <PlayersGridSkeleton />}

      {!loading && filteredPlayers.length === 0 && (
        <motion.div
          className="text-center py-16 text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {search
              ? 'No players match your search.'
              : roleFilter !== 'ALL'
              ? `No ${roleLabel(roleFilter).toLowerCase()}s found.`
              : 'No players found.'}
          </p>
        </motion.div>
      )}

      {!loading && filteredPlayers.length > 0 && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredPlayers.map((player) => (
            <PlayerCard key={player.id} player={player} onSelect={handleSelectPlayer} />
          ))}
        </motion.div>
      )}

      {/* Player count */}
      {!loading && filteredPlayers.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Showing {filteredPlayers.length} player{filteredPlayers.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Profile Sheet */}
      <PlayerProfileSheet
        playerId={selectedPlayerId}
        open={profileOpen}
        onOpenChange={handleProfileOpenChange}
      />
    </div>
  );
}
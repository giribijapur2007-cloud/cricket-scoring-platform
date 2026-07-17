'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  LayoutGrid,
  List,
  Search,
  Plus,
  MapPin,
  Trophy,
  ChevronUp,
  ChevronDown,
  Star,
  Calendar,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAppStore } from '@/store/app-store';
import { PLAYER_ROLE_COLORS } from '@/lib/constants';
import type { Team, TeamPlayer } from '@/lib/types';

// ─── Types ────────────────────────────────────────────────────────────────

interface TeamListItem {
  id: string;
  name: string;
  shortName?: string;
  logo?: string;
  jerseyColor?: string;
  city?: string;
  country: string;
  foundedYear?: number;
  description?: string;
  playerCount: number;
}

interface TeamDetailPlayer {
  id: string;
  battingOrder?: number;
  bowlingOrder?: number;
  role: string;
  jerseyNumber?: number;
  profile: {
    id: string;
    firstName: string;
    lastName: string;
    photo?: string;
    primaryRole: string;
    battingStyle: string;
    bowlingStyle?: string;
    battingHand?: string;
    user?: { name: string; avatar?: string };
  };
}

interface TeamDetail {
  id: string;
  name: string;
  shortName?: string;
  jerseyColor?: string;
  city?: string;
  country: string;
  foundedYear?: number;
  description?: string;
  captain?: { id: string; name: string } | null;
  players: TeamDetailPlayer[];
}

type SortField = 'name' | 'city' | 'players';
type SortDir = 'asc' | 'desc';

// ─── Helpers ──────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatBattingStyle(style: string): string {
  const s = style.replace(/_/g, ' ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatBowlingStyle(style?: string, arm?: string): string {
  if (!style) return '—';
  let s = style.replace(/_/g, ' ').toLowerCase();
  if (arm) s = `${arm.toLowerCase()}-${s}`;
  return s.charAt(0).toUpperCase() + s.slice(1);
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
    PLAYER: 'Player',
  };
  return map[role] || role;
}

// ─── Animation variants ──────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

// ─── Skeleton loaders ────────────────────────────────────────────────────

function TeamsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <div className="h-2 w-full bg-muted" />
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-full" />
            <div className="flex justify-end">
              <Skeleton className="h-8 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TeamDetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Separator className="my-4" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center py-2">
          <Skeleton className="h-4 w-6" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-5 w-20 ml-auto" />
        </div>
      ))}
    </div>
  );
}

// ─── Sort Icon Component (declared outside) ──────────────────────────────

function SortIcon({
  field,
  activeField,
  activeDir,
}: {
  field: SortField;
  activeField: SortField;
  activeDir: SortDir;
}) {
  if (activeField !== field)
    return <ChevronUp className="h-3 w-3 text-muted-foreground/40" />;
  return activeDir === 'asc' ? (
    <ChevronUp className="h-3 w-3 text-primary" />
  ) : (
    <ChevronDown className="h-3 w-3 text-primary" />
  );
}

// ─── Create Team Dialog ──────────────────────────────────────────────────

function CreateTeamDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [form, setForm] = useState({
    name: '',
    shortName: '',
    city: '',
    country: 'India',
    jerseyColor: '#059669',
    description: '',
  });

  const update = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create New Team
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="team-name">Team Name *</Label>
            <Input
              id="team-name"
              placeholder="e.g. Mumbai Titans"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="team-short">Short Name</Label>
            <Input
              id="team-short"
              placeholder="e.g. MT"
              maxLength={3}
              value={form.shortName}
              onChange={(e) => update('shortName', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="team-city">City</Label>
              <Input
                id="team-city"
                placeholder="e.g. Mumbai"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-country">Country</Label>
              <Input
                id="team-country"
                placeholder="e.g. India"
                value={form.country}
                onChange={(e) => update('country', e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="team-color">Jersey Color</Label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                id="team-color"
                value={form.jerseyColor}
                onChange={(e) => update('jerseyColor', e.target.value)}
                className="h-10 w-10 rounded cursor-pointer border border-border"
              />
              <Input
                placeholder="#059669"
                value={form.jerseyColor}
                onChange={(e) => update('jerseyColor', e.target.value)}
                className="flex-1"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="team-desc">Description</Label>
            <textarea
              id="team-desc"
              placeholder="Brief description of the team..."
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>
          <Button className="w-full" disabled={!form.name.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Create Team
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Team Detail Dialog ──────────────────────────────────────────────────

function TeamDetailDialog({
  teamId,
  open,
  onOpenChange,
}: {
  teamId: string | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId || !open) return;
    let cancelled = false;
    fetch(`/api/teams/${teamId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setTeam(data.team || null);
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
  }, [teamId, open]);

  const winPct = 62;
  const totalMatches = 18;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh]">
        <ScrollArea className="max-h-[80vh] pr-2">
          {loading && <TeamDetailSkeleton />}
          {!loading && team && (
            <div className="space-y-5 p-1">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div
                  className="h-16 w-16 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0"
                  style={{ backgroundColor: team.jerseyColor || '#059669' }}
                >
                  {getInitials(team.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold">{team.name}</h2>
                  {team.shortName && (
                    <p className="text-sm text-muted-foreground">{team.shortName}</p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {team.city && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {team.city}, {team.country}
                      </span>
                    )}
                    {team.foundedYear && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Est. {team.foundedYear}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {team.description && (
                <p className="text-sm text-muted-foreground">{team.description}</p>
              )}

              {/* Mock Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{totalMatches}</p>
                  <p className="text-xs text-muted-foreground">Matches</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-500">{winPct}%</p>
                  <p className="text-xs text-muted-foreground">Win Rate</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold">{team.players.length}</p>
                  <p className="text-xs text-muted-foreground">Squad Size</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-bold">
                    {team.captain ? team.captain.name.split(' ')[0] : '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">Captain</p>
                </Card>
              </div>

              <Separator />

              {/* Player Roster */}
              <div>
                <h3 className="font-semibold mb-3">Player Roster</h3>
                {team.players.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    No players in this team yet.
                  </p>
                ) : (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-10 text-center">#</TableHead>
                          <TableHead>Player</TableHead>
                          <TableHead className="hidden sm:table-cell">Role</TableHead>
                          <TableHead className="hidden md:table-cell">Batting</TableHead>
                          <TableHead className="hidden md:table-cell">Bowling</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {team.players.map((tp, idx) => (
                          <TableRow key={tp.id} className="hover:bg-muted/30">
                            <TableCell className="text-center text-muted-foreground text-sm">
                              {tp.battingOrder || idx + 1}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                  style={{ backgroundColor: team.jerseyColor || '#059669' }}
                                >
                                  {getInitials(tp.profile.firstName + ' ' + tp.profile.lastName)}
                                </div>
                                <div className="min-w-0">
                                  <span className="text-sm font-medium truncate block">
                                    {tp.profile.firstName} {tp.profile.lastName}
                                  </span>
                                  {tp.jerseyNumber && (
                                    <span className="text-[10px] text-muted-foreground">
                                      #{tp.jerseyNumber}
                                    </span>
                                  )}
                                </div>
                                {team.captain && team.captain.id === tp.profile.user?.id && (
                                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge variant="secondary" className={roleBadgeClass(tp.profile.primaryRole)}>
                                {roleLabel(tp.profile.primaryRole)}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                              {formatBowlingStyle(tp.profile.battingStyle, tp.profile.battingHand)}
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                              {formatBowlingStyle(tp.profile.bowlingStyle, tp.profile.battingArm || undefined)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}
          {!loading && !team && (
            <div className="text-center py-10 text-muted-foreground">Team not found.</div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

// ─── Team Card (Grid View) ───────────────────────────────────────────────

function TeamCard({
  team,
  onSelect,
}: {
  team: TeamListItem;
  onSelect: (id: string) => void;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full">
        {/* Color accent bar */}
        <div className="h-2 w-full" style={{ backgroundColor: team.jerseyColor || '#059669' }} />
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div
              className="h-12 w-12 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm"
              style={{ backgroundColor: team.jerseyColor || '#059669' }}
            >
              {getInitials(team.name)}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                {team.name}
              </h3>
              {team.shortName && (
                <p className="text-xs text-muted-foreground">{team.shortName}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            {team.city && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3 w-3 shrink-0" />
                {team.city}, {team.country}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                <Users className="h-3 w-3 mr-1" />
                {team.playerCount} {team.playerCount === 1 ? 'player' : 'players'}
              </Badge>
            </div>
          </div>

          {team.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {team.description}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <Button size="sm" variant="outline" onClick={() => onSelect(team.id)} className="gap-1.5 text-xs">
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Main Teams View ─────────────────────────────────────────────────────

export default function TeamsView() {
  const { selectedTeamId, setSelectedTeamId } = useAppStore();
  const [teams, setTeams] = useState<TeamListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchTeams = useCallback(() => {
    fetch('/api/teams')
      .then((r) => r.json())
      .then((data) => {
        setTeams(data.teams || []);
        setLoading(false);
      })
      .catch(() => {
        setTeams([]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleSelectTeam = (id: string) => {
    setSelectedTeamId(id);
    setDetailOpen(true);
  };

  const handleDetailOpenChange = (open: boolean) => {
    setDetailOpen(open);
    if (!open) setSelectedTeamId(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Filter + sort
  const filteredTeams = teams
    .filter((t) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        (t.shortName || '').toLowerCase().includes(q) ||
        (t.city || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortField === 'city') return (a.city || '').localeCompare(b.city || '') * dir;
      if (sortField === 'players') return (a.playerCount - b.playerCount) * dir;
      return 0;
    });

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Teams
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and browse cricket teams
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2 w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Create Team
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search teams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="gap-1.5 px-3"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-xs">Grid</span>
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="gap-1.5 px-3"
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-xs">List</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading && <TeamsGridSkeleton />}

      {!loading && filteredTeams.length === 0 && (
        <motion.div
          className="text-center py-16 text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {search ? 'No teams match your search.' : 'No teams found.'}
          </p>
        </motion.div>
      )}

      {!loading && viewMode === 'grid' && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredTeams.map((team) => (
            <TeamCard key={team.id} team={team} onSelect={handleSelectTeam} />
          ))}
        </motion.div>
      )}

      {!loading && viewMode === 'list' && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="rounded-lg border overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    Team
                    <SortIcon field="name" activeField={sortField} activeDir={sortDir} />
                  </div>
                </TableHead>
                <TableHead
                  className="hidden sm:table-cell cursor-pointer select-none"
                  onClick={() => handleSort('city')}
                >
                  <div className="flex items-center gap-1">
                    City
                    <SortIcon field="city" activeField={sortField} activeDir={sortDir} />
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none text-center"
                  onClick={() => handleSort('players')}
                >
                  <div className="flex items-center gap-1 justify-center">
                    Players
                    <SortIcon field="players" activeField={sortField} activeDir={sortDir} />
                  </div>
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTeams.map((team) => (
                <TableRow key={team.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div
                        className="h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ backgroundColor: team.jerseyColor || '#059669' }}
                      >
                        {getInitials(team.name)}
                      </div>
                      <div>
                        <span className="font-medium text-sm">{team.name}</span>
                        {team.shortName && (
                          <span className="text-xs text-muted-foreground ml-2">
                            {team.shortName}
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                    {team.city || '—'}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="text-xs">
                      {team.playerCount}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleSelectTeam(team.id)}
                      className="text-xs"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </motion.div>
      )}

      {/* Dialogs */}
      <TeamDetailDialog
        teamId={selectedTeamId}
        open={detailOpen}
        onOpenChange={handleDetailOpenChange}
      />
      <CreateTeamDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
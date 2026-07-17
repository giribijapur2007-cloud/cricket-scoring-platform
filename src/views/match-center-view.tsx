'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Swords,
  Calendar,
  MapPin,
  Clock,
  Trophy,
  Eye,
  Radio,
  CircleDot,
  Zap,
  Star,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useAppStore } from '@/store/app-store';
import type {
  Match,
  Innings,
  BattingInnings,
  BowlingInnings,
  BallEvent,
  Commentary,
  FallOfWicket,
} from '@/lib/types';
import { MATCH_STATUS_COLORS } from '@/lib/constants';

// ─── Animation Variants ───────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const tabContentVariants = {
  hidden: { opacity: 0, x: 10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25 } },
  exit: { opacity: 0, x: -10, transition: { duration: 0.15 } },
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

function getPlayerShortName(player?: { firstName: string; lastName: string; user?: { name: string } } | null): string {
  if (!player) return '?';
  const name = player.user?.name || `${player.firstName} ${player.lastName}`;
  const parts = name.split(' ');
  if (parts.length === 1) return name.slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1].slice(0, 2)}`.toUpperCase();
}

function getDismissalText(batting: BattingInnings, allBowling: BowlingInnings[]): string {
  if (!batting.isOut) return 'not out';
  if (!batting.dismissalType) return 'out';
  const bowler = allBowling.find((b) => b.playerId === batting.dismissalBowlerId);
  const bowlerName = bowler?.player ? getPlayerShortName(bowler.player) : '';
  switch (batting.dismissalType) {
    case 'BOWLED':
      return `b ${bowlerName}`;
    case 'CAUGHT':
      return `c ${bowlerName}`;
    case 'CAUGHT_AND_BOWLED':
      return `c & b ${bowlerName}`;
    case 'LBW':
      return `lbw ${bowlerName}`;
    case 'STUMPED':
      return `st ${bowlerName}`;
    case 'RUN_OUT':
      return 'run out';
    case 'HIT_WICKET':
      return `h/w ${bowlerName}`;
    default:
      return batting.dismissalType.replace(/_/g, ' ').toLowerCase();
  }
}

function getBallColor(ball: BallEvent): string {
  if (ball.isWicket) return 'bg-red-500 text-white';
  if (ball.isSix) return 'bg-emerald-600 text-white';
  if (ball.isFour) return 'bg-emerald-500 text-white ring-2 ring-emerald-400/50';
  if (ball.deliveryType === 'WIDE' || ball.deliveryType === 'NO_BALL' || ball.extraRuns > 0) return 'bg-yellow-500 text-black';
  if (ball.runsScored === 0) return 'bg-gray-500 text-white';
  if (ball.runsScored === 1) return 'bg-emerald-700 text-white';
  if (ball.runsScored === 2) return 'bg-emerald-700 text-white';
  if (ball.runsScored === 3) return 'bg-emerald-700 text-white';
  return 'bg-gray-500 text-white';
}

function getBallLabel(ball: BallEvent): string {
  if (ball.isWicket) return 'W';
  if (ball.isSix) return '6';
  if (ball.isFour) return '4';
  if (ball.deliveryType === 'WIDE') return 'Wd';
  if (ball.deliveryType === 'NO_BALL') return 'Nb';
  const totalRuns = ball.runsScored + (ball.extraRuns || 0);
  return String(totalRuns);
}

// ─── Skeleton Components ───────────────────────────────────────────────────

function MatchCardSkeleton() {
  return (
    <Card className="py-3">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-5 w-full" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      </CardContent>
    </Card>
  );
}

function ScorecardSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

// ─── Match List Card Component ──────────────────────────────────────────────

interface MatchListCardProps {
  match: Match;
  onSelect: (id: string) => void;
}

function MatchListCard({ match, onSelect }: MatchListCardProps) {
  return (
    <motion.div variants={itemVariants} whileHover={{ scale: 1.005 }} className="cursor-pointer">
      <Card
        className="py-3 transition-all hover:border-primary/30 hover:shadow-sm"
        onClick={() => onSelect(match.id)}
      >
        <CardContent className="space-y-3 p-4">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className={MATCH_STATUS_COLORS[match.status] || 'bg-gray-500 text-white'}>
                {match.status === 'LIVE' && (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-white live-dot mr-1" />
                )}
                {match.status}
              </Badge>
              {match.matchNumber && (
                <span className="text-xs text-muted-foreground">
                  Match {match.matchNumber}
                </span>
              )}
              {match.round && (
                <span className="text-xs text-muted-foreground">
                  &middot; {match.round}
                </span>
              )}
            </div>
            {match.tournament && (
              <span className="text-xs text-muted-foreground truncate max-w-[120px] hidden sm:block">
                {match.tournament.shortName || match.tournament.name}
              </span>
            )}
          </div>

          {/* Teams */}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                      {match.homeTeam?.shortName || 'HM'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold truncate">
                    {match.homeTeam?.name || 'Home Team'}
                  </span>
                </div>
                {(match.status !== 'SCHEDULED') && (
                  <span className="text-sm font-bold shrink-0">
                    {match.homeScore}/{match.homeWickets}
                    <span className="text-xs text-muted-foreground font-normal ml-1">
                      ({formatOvers(match.homeOvers)})
                    </span>
                  </span>
                )}
              </div>
              <Separator className="my-1.5" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                      {match.awayTeam?.shortName || 'AW'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold truncate">
                    {match.awayTeam?.name || 'Away Team'}
                  </span>
                </div>
                {(match.status !== 'SCHEDULED') && (
                  <span className="text-sm font-bold shrink-0">
                    {match.awayScore}/{match.awayWickets}
                    <span className="text-xs text-muted-foreground font-normal ml-1">
                      ({formatOvers(match.awayOvers)})
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Result */}
          {match.resultDescription && (
            <p className="text-xs text-primary font-medium">{match.resultDescription}</p>
          )}

          {/* Footer */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            {match.ground && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {match.ground.name}, {match.ground.city}
              </span>
            )}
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
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Scorecard Component ──────────────────────────────────────────────────

interface ScorecardProps {
  innings: Innings;
}

function ScorecardTab({ innings }: ScorecardProps) {
  return (
    <div className="space-y-6">
      {/* Innings Header */}
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
            {innings.battingTeam?.shortName || 'BAT'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold">
            {innings.battingTeam?.name || 'Batting Team'} Innings
          </h3>
          <p className="text-sm text-muted-foreground">
            {innings.runs}/{innings.wickets} ({formatOvers(innings.overs)} ov)
            {innings.extras > 0 && (
              <span className="ml-2">Extras: {innings.extras}</span>
            )}
          </p>
        </div>
      </div>

      {/* Batting Table */}
      <div>
        <h4 className="text-sm font-medium mb-2 text-muted-foreground">Batting</h4>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">#</TableHead>
              <TableHead>Batsman</TableHead>
              <TableHead className="text-center w-10">R</TableHead>
              <TableHead className="text-center w-10 hidden sm:table-cell">B</TableHead>
              <TableHead className="text-center w-10 hidden sm:table-cell">4s</TableHead>
              <TableHead className="text-center w-10 hidden sm:table-cell">6s</TableHead>
              <TableHead className="text-right w-12">SR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(innings.batting || []).map((batting, idx) => (
              <TableRow key={batting.id}>
                <TableCell className="text-xs text-muted-foreground">{batting.battingOrder}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">
                      {getPlayerName(batting.player)}
                      {batting.isOut && (
                        <span className="text-muted-foreground">
                          {' '}{batting.strikeRate ? '' : ''}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getDismissalText(batting, innings.bowling || [])}
                    </p>
                  </div>
                </TableCell>
                <TableCell className={`text-center font-bold ${batting.runs >= 50 ? 'text-primary' : ''}`}>
                  {batting.runs}
                  {!batting.isOut && <span className="text-muted-foreground">*</span>}
                </TableCell>
                <TableCell className="text-center hidden sm:table-cell">{batting.balls}</TableCell>
                <TableCell className="text-center hidden sm:table-cell">{batting.fours}</TableCell>
                <TableCell className="text-center hidden sm:table-cell">{batting.sixes}</TableCell>
                <TableCell className="text-right text-xs">
                  {batting.strikeRate ? batting.strikeRate.toFixed(1) : batting.balls > 0 ? ((batting.runs / batting.balls) * 100).toFixed(1) : '0.0'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Bowling Table */}
      {(innings.bowling || []).length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-2 text-muted-foreground">Bowling</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bowler</TableHead>
                <TableHead className="text-center w-10">O</TableHead>
                <TableHead className="text-center w-10 hidden sm:table-cell">M</TableHead>
                <TableHead className="text-center w-10 hidden md:table-cell">R</TableHead>
                <TableHead className="text-center w-10">W</TableHead>
                <TableHead className="text-right w-12">Econ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(innings.bowling || []).map((bowling) => (
                <TableRow key={bowling.id}>
                  <TableCell>
                    <p className="font-medium text-sm">{getPlayerName(bowling.player)}</p>
                  </TableCell>
                  <TableCell className="text-center">{formatOvers(bowling.overs)}</TableCell>
                  <TableCell className="text-center hidden sm:table-cell">{bowling.maidens}</TableCell>
                  <TableCell className="text-center hidden md:table-cell">{bowling.runs}</TableCell>
                  <TableCell className="text-center font-bold">{bowling.wickets}</TableCell>
                  <TableCell className="text-right text-xs">
                    {bowling.economy ? bowling.economy.toFixed(1) : bowling.balls > 0 ? ((bowling.runs / (bowling.balls / 6)) ).toFixed(1) : '0.0'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Ball-by-Ball Component ────────────────────────────────────────────────

interface BallByBallProps {
  innings: Innings;
  allInnings: Innings[];
}

function BallByBallTab({ innings, allInnings }: BallByBallProps) {
  const balls = innings.ballByBall || [];

  // Group balls by over
  const oversMap = useMemo(() => {
    const map: Record<number, BallEvent[]> = {};
    balls.forEach((ball) => {
      if (!map[ball.overNumber]) map[ball.overNumber] = [];
      map[ball.overNumber].push(ball);
    });
    return map;
  }, [balls]);

  const sortedOvers = Object.keys(oversMap).map(Number).sort((a, b) => a - b);

  // Build worm chart data
  const wormData = useMemo(() => {
    return balls.reduce<Array<{ ball: number; runs: number; label: string }>>((acc, ball) => {
      const prevRuns = acc.length > 0 ? acc[acc.length - 1].runs : 0;
      acc.push({
        ball: ball.totalBallNumber,
        runs: prevRuns + ball.runsScored + (ball.extraRuns || 0),
        label: `${ball.overNumber}.${ball.ballNumber}`,
      });
      return acc;
    }, []);
  }, [balls]);

  // Find batsman and bowler names from the batting/bowling arrays
  const getStrikerName = useCallback(
    (id?: string) => {
      if (!id) return '';
      const battingEntry = innings.batting?.find((b) => b.playerId === id);
      return battingEntry ? getPlayerName(battingEntry.player) : '';
    },
    [innings.batting]
  );

  const getBowlerName = useCallback(
    (id?: string) => {
      if (!id) return '';
      const bowlingEntry = innings.bowling?.find((b) => b.playerId === id);
      return bowlingEntry ? getPlayerName(bowlingEntry.player) : '';
    },
    [innings.bowling]
  );

  return (
    <div className="space-y-4">
      {/* Over summary bar */}
      <div className="flex gap-2 flex-wrap">
        {sortedOvers.map((overNum) => {
          const overBalls = oversMap[overNum];
          const overRuns = overBalls.reduce((sum, b) => sum + b.runsScored + (b.extraRuns || 0), 0);
          const overWickets = overBalls.filter((b) => b.isWicket).length;
          return (
            <div
              key={overNum}
              className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
            >
              <span className="text-muted-foreground">Ov {overNum}</span>
              <span className="font-medium">
                {overRuns}
                {overWickets > 0 && <span className="text-red-500 ml-0.5">/{overWickets}</span>}
              </span>
            </div>
          );
        })}
      </div>

      {/* Over-by-over accordion */}
      {sortedOvers.length > 0 ? (
        <Accordion type="multiple" className="space-y-2">
          {sortedOvers.map((overNum) => {
            const overBalls = oversMap[overNum];
            const overRuns = overBalls.reduce((sum, b) => sum + b.runsScored + (b.extraRuns || 0), 0);
            const overWickets = overBalls.filter((b) => b.isWicket).length;
            const hasHighlight = overBalls.some((b) => b.isFour || b.isSix || b.isWicket);

            return (
              <AccordionItem key={overNum} value={`over-${overNum}`} className={hasHighlight ? 'border-primary/20' : ''}>
                <AccordionTrigger className="py-2.5 px-3 hover:no-underline">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">Over {overNum}</span>
                    <span className="text-sm text-muted-foreground">
                      {overRuns} runs
                      {overWickets > 0 && <span className="text-red-500 ml-1">({overWickets} wkt)</span>}
                    </span>
                    {/* Ball indicators */}
                    <div className="flex gap-1 ml-2">
                      {overBalls.map((ball) => (
                        <span
                          key={ball.ballNumber}
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${getBallColor(ball)}`}
                        >
                          {getBallLabel(ball)}
                        </span>
                      ))}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-3">
                  <div className="space-y-1.5">
                    {overBalls.map((ball) => (
                      <div
                        key={ball.ballNumber}
                        className={`flex items-start gap-3 rounded-md p-2 text-xs ${
                          ball.isWicket ? 'bg-red-500/10' :
                          ball.isSix ? 'bg-emerald-500/10' :
                          ball.isFour ? 'bg-emerald-500/5' :
                          ''
                        }`}
                      >
                        <span className="font-mono text-muted-foreground shrink-0 w-8">
                          {overNum}.{ball.ballNumber}
                        </span>
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${getBallColor(ball)}`}
                        >
                          {getBallLabel(ball)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{ball.commentary || `${ball.runsScored} run(s)`}</p>
                          <div className="flex gap-2 text-muted-foreground mt-0.5">
                            {ball.strikerId && (
                              <span>{getStrikerName(ball.strikerId)}</span>
                            )}
                            {ball.bowlerId && (
                              <span>to {getBowlerName(ball.bowlerId)}</span>
                            )}
                          </div>
                        </div>
                        <span className="font-medium shrink-0">
                          {ball.runsScored + (ball.extraRuns || 0)} run{ball.runsScored + (ball.extraRuns || 0) !== 1 ? 's' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      ) : (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <CircleDot className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">No ball-by-ball data available</p>
        </div>
      )}

      {/* Worm Chart */}
      {wormData.length > 1 && (
        <Card className="py-4">
          <CardHeader className="pb-0 px-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              Run Progression (Worm Chart)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pt-2">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={wormData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                  className="text-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  className="text-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: number) => [`${value} runs`, 'Cumulative']}
                />
                <Line
                  type="monotone"
                  dataKey="runs"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Commentary Component ──────────────────────────────────────────────────

interface CommentaryTabProps {
  commentary: Commentary[];
}

function CommentaryTab({ commentary }: CommentaryTabProps) {
  const sortedCommentary = [...commentary].sort((a, b) => {
    if (!a.overNumber || !b.overNumber) return 0;
    if (a.overNumber !== b.overNumber) return b.overNumber - a.overNumber;
    return (b.ballNumber || 0) - (a.ballNumber || 0);
  });

  return (
    <div className="space-y-1">
      {sortedCommentary.length > 0 ? (
        sortedCommentary.map((entry, idx) => {
          const overPrefix = entry.overNumber && entry.ballNumber
            ? `${entry.overNumber}.${entry.ballNumber}`
            : '';
          const isFour = entry.text.toLowerCase().includes('four');
          const isSix = entry.text.toLowerCase().includes('six');
          const isWicket = entry.text.toLowerCase().includes('wicket') || entry.text.toLowerCase().includes('wkt');
          const isHighlight = entry.isHighlight || isFour || isSix || isWicket;

          return (
            <motion.div
              key={entry.id || idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.02 }}
              className={`flex gap-3 rounded-lg p-2.5 text-sm ${
                isWicket ? 'bg-red-500/10 border-l-2 border-red-500' :
                isSix ? 'bg-emerald-500/10 border-l-2 border-emerald-500' :
                isFour ? 'bg-emerald-500/5 border-l-2 border-emerald-400' :
                isHighlight ? 'bg-amber-500/5 border-l-2 border-amber-400' :
                'hover:bg-muted/50'
              }`}
            >
              <span className="font-mono text-xs text-muted-foreground shrink-0 w-8 pt-0.5">
                {overPrefix}
              </span>
              <div className="flex-1 min-w-0">
                <p className={isHighlight ? 'font-medium' : ''}>{entry.text}</p>
                {entry.isHighlight && (
                  <Badge
                    variant="outline"
                    className={`mt-1 text-[10px] ${
                      isWicket ? 'border-red-500/30 text-red-500' :
                      isSix ? 'border-emerald-500/30 text-emerald-500' :
                      'border-amber-500/30 text-amber-500'
                    }`}
                  >
                    {isWicket ? 'WICKET' : isSix ? 'SIX' : 'FOUR'}
                  </Badge>
                )}
              </div>
            </motion.div>
          );
        })
      ) : (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Radio className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">No commentary available</p>
        </div>
      )}
    </div>
  );
}

// ─── Worm Chart Tab Component ──────────────────────────────────────────────

interface WormChartProps {
  inningsList: Innings[];
}

function WormChartTab({ inningsList }: WormChartProps) {
  const chartData = useMemo(() => {
    const allBalls: { ball: number; runs1?: number; runs2?: number; label: string }[] = [];

    inningsList.forEach((innings, idx) => {
      const balls = innings.ballByBall || [];
      balls.reduce<{ cum: number }>((state, ball) => {
        state.cum = ball.runsScored + (ball.extraRuns || 0) + state.cum;
        const key = idx === 0 ? 'runs1' : 'runs2';
        const existing = allBalls.find((d) => d.ball === ball.totalBallNumber);
        if (existing) {
          existing[key] = state.cum;
        } else {
          allBalls.push({
            ball: ball.totalBallNumber,
            [key]: state.cum,
            label: `${ball.overNumber}.${ball.ballNumber}`,
          });
        }
        return state;
      }, { cum: 0 });
    });

    return allBalls.sort((a, b) => a.ball - b.ball);
  }, [inningsList]);

  if (chartData.length < 2) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <Zap className="h-8 w-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">Not enough data for the worm chart</p>
      </div>
    );
  }

  return (
    <Card className="py-4">
      <CardContent className="px-2">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              interval="preserveStartEnd"
              className="text-muted-foreground"
            />
            <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            {inningsList[0] && (
              <Line
                type="monotone"
                dataKey="runs1"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                name={inningsList[0].battingTeam?.shortName || '1st Innings'}
              />
            )}
            {inningsList[1] && (
              <Line
                type="monotone"
                dataKey="runs2"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                dot={false}
                name={inningsList[1].battingTeam?.shortName || '2nd Innings'}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
        {inningsList.length > 1 && (
          <div className="flex items-center justify-center gap-4 mt-3">
            {inningsList[0] && (
              <div className="flex items-center gap-1.5 text-xs">
                <div className="h-3 w-3 rounded-full bg-primary" />
                {inningsList[0].battingTeam?.shortName || '1st Innings'}
              </div>
            )}
            {inningsList[1] && (
              <div className="flex items-center gap-1.5 text-xs">
                <div className="h-3 w-3 rounded-full" style={{ background: 'hsl(var(--chart-2))' }} />
                {inningsList[1].battingTeam?.shortName || '2nd Innings'}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Fall of Wickets Component ─────────────────────────────────────────────

interface FOWProps {
  innings: Innings[];
}

function FallOfWickets({ innings }: FOWProps) {
  const allFow = innings.flatMap((inn) =>
    (inn.fow || []).map((f) => ({
      ...f,
      inningsNumber: inn.inningsNumber,
      teamName: inn.battingTeam?.shortName || inn.battingTeam?.name || 'Team',
    }))
  );

  if (allFow.length === 0) return null;

  return (
    <Card className="py-4">
      <CardHeader className="pb-0 px-4">
        <CardTitle className="text-base">Fall of Wickets</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {innings.map((inn) => {
            const fows = inn.fow || [];
            if (fows.length === 0) return null;
            return (
              <div key={inn.id} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {inn.battingTeam?.shortName || 'Team'} - {inn.runs}/{inn.wickets} ({formatOvers(inn.overs)} ov)
                </p>
                {fows.map((fow) => (
                  <div key={fow.id} className="flex items-center gap-2 text-sm">
                    <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-mono">
                      {fow.wicketNumber}-{fow.teamScore}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      ({formatOvers(fow.teamOvers)} ov)
                    </span>
                    <Separator orientation="vertical" className="h-3" />
                    <span className="text-xs">{fow.batsmanRuns} runs</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Match Detail View ─────────────────────────────────────────────────────

interface MatchDetailProps {
  matchId: string;
  onBack: () => void;
}

function MatchDetail({ matchId, onBack }: MatchDetailProps) {
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('scorecard');

  useEffect(() => {
    async function fetchMatch() {
      try {
        setLoading(true);
        const res = await fetch(`/api/matches/${matchId}`);
        if (!res.ok) throw new Error('Failed to fetch match');
        const data = await res.json();
        setMatch(data.match);
      } catch (err) {
        console.error('Error fetching match:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMatch();
  }, [matchId]);

  // Reset active tab when match changes
  useEffect(() => {
    setActiveTab('scorecard');
  }, [matchId]);

  if (loading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-md" />
          <Skeleton className="h-8 w-64" />
        </div>
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-60 w-full rounded-xl" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <Swords className="h-12 w-12 text-muted-foreground/50" />
        <p className="text-muted-foreground">Match not found</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  const inningsList = match.innings || [];
  const commentaryList = match.commentary || [];
  const hasScoreData = inningsList.length > 0 && inningsList.some((inn) => (inn.batting?.length || 0) > 0);

  // Calculate current run rate and required run rate for live matches
  let crr = 0;
  let rrr = 0;
  if (match.status === 'LIVE' && inningsList.length >= 2) {
    const secondInnings = inningsList.find((i) => i.inningsNumber === 2);
    if (secondInnings && secondInnings.overs > 0) {
      crr = secondInnings.runs / secondInnings.overs;
      if (secondInnings.target) {
        const remaining = secondInnings.target - secondInnings.runs;
        const remainingBalls = (match.oversPerInnings * 6 - secondInnings.balls);
        rrr = remainingBalls > 0 ? (remaining / remainingBalls) * 6 : 0;
      }
    }
  } else if (match.status === 'LIVE' && inningsList.length === 1) {
    const firstInnings = inningsList[0];
    if (firstInnings && firstInnings.overs > 0) {
      crr = firstInnings.runs / firstInnings.overs;
    }
  }

  // Find current striker info for live match
  let strikerInfo: { name: string; runs: number; balls: number } | null = null;
  if (match.status === 'LIVE') {
    const currentInnings = inningsList.length >= 2
      ? inningsList.find((i) => i.inningsNumber === 2) || inningsList[0]
      : inningsList[0];
    if (currentInnings) {
      const notOutBatsman = currentInnings.batting?.filter((b) => !b.isOut);
      if (notOutBatsman && notOutBatsman.length > 0) {
        const striker = notOutBatsman[0];
        strikerInfo = {
          name: getPlayerName(striker.player),
          runs: striker.runs,
          balls: striker.balls,
        };
      }
    }
  }

  return (
    <motion.div
      className="space-y-4 p-4 md:p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header ── */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {match.status === 'LIVE' && (
              <Badge className="bg-red-500 text-white gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-white live-dot" />
                LIVE
              </Badge>
            )}
            <h1 className="text-lg font-bold md:text-xl truncate">
              {match.matchNumber ? `Match ${match.matchNumber}` : 'Match Details'}
              {match.round && ` · ${match.round}`}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground truncate">
            {match.tournament?.name || 'Tournament Match'}
          </p>
        </div>
      </motion.div>

      {/* ── Score Banner ── */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden py-4">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row items-stretch gap-4 md:gap-6">
              {/* Home Team */}
              <div className="flex-1 flex items-center gap-4">
                <Avatar className="h-14 w-14 shrink-0">
                  <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">
                    {match.homeTeam?.shortName || 'HM'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold text-sm md:text-base truncate">
                    {match.homeTeam?.name || 'Home Team'}
                  </p>
                  <p className="text-2xl font-bold tracking-tight md:text-3xl">
                    {match.homeScore}/{match.homeWickets}
                    <span className="text-sm text-muted-foreground font-normal ml-2">
                      ({formatOvers(match.homeOvers)} ov)
                    </span>
                  </p>
                </div>
              </div>

              {/* VS Divider */}
              <div className="flex items-center justify-center shrink-0">
                <Separator orientation="vertical" className="hidden md:block h-12" />
                <Separator className="md:hidden w-12" />
                <span className="absolute text-xs font-medium text-muted-foreground bg-background px-1 hidden md:block">
                  VS
                </span>
              </div>

              {/* Away Team */}
              <div className="flex-1 flex items-center gap-4 justify-end md:text-right">
                <div className="min-w-0">
                  <p className="font-semibold text-sm md:text-base truncate">
                    {match.awayTeam?.name || 'Away Team'}
                  </p>
                  <p className="text-2xl font-bold tracking-tight md:text-3xl">
                    {match.awayScore}/{match.awayWickets}
                    <span className="text-sm text-muted-foreground font-normal ml-2">
                      ({formatOvers(match.awayOvers)} ov)
                    </span>
                  </p>
                </div>
                <Avatar className="h-14 w-14 shrink-0">
                  <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">
                    {match.awayTeam?.shortName || 'AW'}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Status / Result */}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              {match.resultDescription && (
                <p className="font-medium text-primary">{match.resultDescription}</p>
              )}
              {match.status === 'LIVE' && strikerInfo && (
                <p className="text-muted-foreground">
                  Batting: {strikerInfo.name} {strikerInfo.runs}({strikerInfo.balls})
                </p>
              )}
            </div>

            {/* Extra Info Row */}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {match.tossWinner && match.tossDecision && (
                <span>Toss: {match.tossWinner.shortName || match.tossWinner.name} elected to {match.tossDecision.toLowerCase()}</span>
              )}
              {match.manOfTheMatch && (
                <span className="flex items-center gap-1 text-primary">
                  <Star className="h-3 w-3" />
                  MoM: {match.manOfTheMatch}
                </span>
              )}
              {crr > 0 && (
                <span>CRR: {crr.toFixed(2)}</span>
              )}
              {rrr > 0 && (
                <span>RRR: {rrr.toFixed(2)}</span>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Tabs Section ── */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full flex overflow-x-auto scrollbar-hide">
            <TabsTrigger value="scorecard" className="gap-1.5">
              <Swords className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Scorecard</span>
              <span className="sm:hidden">Score</span>
            </TabsTrigger>
            <TabsTrigger value="ballbyball" className="gap-1.5">
              <CircleDot className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ball-by-Ball</span>
              <span className="sm:hidden">Balls</span>
            </TabsTrigger>
            <TabsTrigger value="commentary" className="gap-1.5">
              <Radio className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Commentary</span>
              <span className="sm:hidden">Comm</span>
            </TabsTrigger>
            <TabsTrigger value="worm" className="gap-1.5">
              <Zap className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Worm Chart</span>
              <span className="sm:hidden">Chart</span>
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            {/* Scorecard Tab */}
            <TabsContent value="scorecard">
              <motion.div
                key="scorecard"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Card className="py-4">
                  <CardContent className="p-4">
                    {hasScoreData ? (
                      <div className="space-y-8">
                        {inningsList.map((innings) => (
                          <div key={innings.id}>
                            <ScorecardTab innings={innings} />
                            {innings.inningsNumber < inningsList.length && (
                              <Separator className="my-6" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-8 text-center">
                        <Swords className="h-8 w-8 text-muted-foreground/50" />
                        <p className="text-sm text-muted-foreground">Scorecard not available yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Ball-by-Ball Tab */}
            <TabsContent value="ballbyball">
              <motion.div
                key="ballbyball"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Card className="py-4">
                  <CardContent className="p-4">
                    {/* Innings selector if multiple innings */}
                    {inningsList.length > 0 ? (
                      <ScrollArea className="max-h-[600px]">
                        {inningsList.map((innings) => (
                          <div key={innings.id} className="mb-8 last:mb-0">
                            <div className="flex items-center gap-2 mb-4">
                              <Avatar className="h-7 w-7">
                                <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                                  {innings.battingTeam?.shortName || 'BAT'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium">
                                {innings.battingTeam?.name || 'Batting Team'} - {innings.runs}/{innings.wickets} ({formatOvers(innings.overs)} ov)
                              </span>
                            </div>
                            <BallByBallTab innings={innings} allInnings={inningsList} />
                            {innings.inningsNumber < inningsList.length && (
                              <Separator className="my-6" />
                            )}
                          </div>
                        ))}
                        <ScrollBar orientation="vertical" />
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-8 text-center">
                        <CircleDot className="h-8 w-8 text-muted-foreground/50" />
                        <p className="text-sm text-muted-foreground">Ball-by-ball data not available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Commentary Tab */}
            <TabsContent value="commentary">
              <motion.div
                key="commentary"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Card className="py-4">
                  <CardContent className="p-4">
                    <ScrollArea className="max-h-[600px]">
                      <CommentaryTab commentary={commentaryList} />
                      <ScrollBar orientation="vertical" />
                    </ScrollArea>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Worm Chart Tab */}
            <TabsContent value="worm">
              <motion.div
                key="worm"
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <WormChartTab inningsList={inningsList} />
              </motion.div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </motion.div>

      {/* ── Fall of Wickets ── */}
      {inningsList.some((inn) => inn.fow && inn.fow.length > 0) && (
        <motion.div variants={itemVariants}>
          <FallOfWickets innings={inningsList} />
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── Main Match Center View ────────────────────────────────────────────────

type FilterTab = 'ALL' | 'LIVE' | 'SCHEDULED' | 'COMPLETED';

export default function MatchCenterView() {
  const { selectedMatchId, setSelectedMatchId } = useAppStore();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');

  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/matches');
      if (!res.ok) throw new Error('Failed to fetch matches');
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (err) {
      console.error('Error fetching matches:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const filteredMatches = useMemo(() => {
    if (activeFilter === 'ALL') return matches;
    return matches.filter((m) => m.status === activeFilter);
  }, [matches, activeFilter]);

  const handleSelectMatch = (id: string) => {
    setSelectedMatchId(id);
  };

  const handleBack = () => {
    setSelectedMatchId(null);
  };

  // If a match is selected, show detail view
  if (selectedMatchId) {
    return (
      <div className="min-h-screen bg-background">
        <MatchDetail matchId={selectedMatchId} onBack={handleBack} />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-background p-4 md:p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Match Center</h1>
        <p className="text-muted-foreground mt-1">
          Browse all matches, check live scores, and view detailed scorecards.
        </p>
      </motion.div>

      {/* Filter Tabs */}
      <motion.div variants={itemVariants} className="mt-5">
        <Tabs value={activeFilter} onValueChange={(v) => setActiveFilter(v as FilterTab)}>
          <TabsList>
            <TabsTrigger value="ALL" className="gap-1.5">
              <Swords className="h-3.5 w-3.5" />
              All
            </TabsTrigger>
            <TabsTrigger value="LIVE" className="gap-1.5">
              <Radio className="h-3.5 w-3.5 text-red-500" />
              Live
              {matches.filter((m) => m.status === 'LIVE').length > 0 && (
                <Badge variant="destructive" className="h-4 min-w-[16px] px-1 text-[10px]">
                  {matches.filter((m) => m.status === 'LIVE').length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="SCHEDULED" className="gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="COMPLETED" className="gap-1.5">
              <Trophy className="h-3.5 w-3.5" />
              Completed
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-4"
            >
              {/* Match List */}
              {loading ? (
                <motion.div variants={containerVariants} className="space-y-3" initial="hidden" animate="visible">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <motion.div key={i} variants={itemVariants}>
                      <MatchCardSkeleton />
                    </motion.div>
                  ))}
                </motion.div>
              ) : filteredMatches.length > 0 ? (
                <motion.div variants={containerVariants} className="space-y-3" initial="hidden" animate="visible">
                  {filteredMatches.map((match) => (
                    <MatchListCard key={match.id} match={match} onSelect={handleSelectMatch} />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-3 py-16 text-center"
                >
                  <Swords className="h-12 w-12 text-muted-foreground/30" />
                  <p className="text-muted-foreground">No {activeFilter === 'ALL' ? '' : activeFilter.toLowerCase() + ' '}matches found</p>
                  {activeFilter !== 'ALL' && (
                    <Button variant="outline" size="sm" onClick={() => setActiveFilter('ALL')}>
                      View All Matches
                    </Button>
                  )}
                </motion.div>
              )}

              {/* Match count */}
              {!loading && filteredMatches.length > 0 && (
                <p className="text-center text-xs text-muted-foreground mt-4">
                  Showing {filteredMatches.length} match{filteredMatches.length !== 1 ? 'es' : ''}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}

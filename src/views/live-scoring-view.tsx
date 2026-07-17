'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Zap,
  Shield,
  RefreshCw,
  RotateCw,
  AlertTriangle,
  Activity,
  Flame,
  ArrowRight,
  Crosshair,
  Undo2,
  Eye,
  Timer,
  ChevronDown,
  ChevronUp,
  Trophy,
  Users,
  Target,
  Skull,
  CircleDot,
  Pause,
  Play,
  X,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';

import type {
  BallEvent,
  WicketType,
  DeliveryType,
  Match,
  Innings,
  BattingInnings,
} from '@/lib/types';
import { WICKET_TYPE_LABELS } from '@/lib/constants';
import { useAppStore } from '@/store/app-store';

// ─── Local Types ───────────────────────────────────────────────

interface PlayerOption {
  id: string;
  name: string;
  role: string;
}

interface LocalBallEvent {
  id: string;
  overNumber: number;
  ballNumber: number;
  strikerId?: string;
  nonStrikerId?: string;
  bowlerId?: string;
  deliveryType: DeliveryType;
  runsScored: number;
  isFour: boolean;
  isSix: boolean;
  isWicket: boolean;
  wicketType?: WicketType;
  extraRuns: number;
  isFreeHit: boolean;
  resultLabel: string;
}

interface OverSummary {
  overNumber: number;
  runs: number;
  wickets: number;
  legalBalls: number;
}

// ─── Demo Data ─────────────────────────────────────────────────

const DEMO_BATTING_PLAYERS: PlayerOption[] = [
  { id: 'p1', name: 'R. Sharma', role: 'BATSMAN' },
  { id: 'p2', name: 'I. Kishan', role: 'WICKETKEEPER' },
  { id: 'p3', name: 'S. Yadav', role: 'BATSMAN' },
  { id: 'p4', name: 'T. Iyer', role: 'BATSMAN' },
  { id: 'p5', name: 'H. Pandya', role: 'ALLROUNDER' },
  { id: 'p6', name: 'K. Pollard', role: 'ALLROUNDER' },
  { id: 'p7', name: 'R. Chahar', role: 'BOWLER' },
  { id: 'p8', name: 'J. Bumrah', role: 'BOWLER' },
  { id: 'p9', name: 'B. Kumar', role: 'BOWLER' },
  { id: 'p10', name: 'R. Jadeja', role: 'ALLROUNDER' },
  { id: 'p11', name: 'Y. Chahal', role: 'BOWLER' },
];

const DEMO_BOWLING_PLAYERS: PlayerOption[] = [
  { id: 'p12', name: 'S. Gill', role: 'BATSMAN' },
  { id: 'p13', name: 'R. Uthappa', role: 'WICKETKEEPER' },
  { id: 'p14', name: 'V. Kohli', role: 'BATSMAN' },
  { id: 'p15', name: 'A. Russell', role: 'ALLROUNDER' },
  { id: 'p16', name: 'D. Karthik', role: 'WICKETKEEPER' },
  { id: 'p17', name: 'S. Narine', role: 'ALLROUNDER' },
  { id: 'p18', name: 'P. Chawla', role: 'BOWLER' },
  { id: 'p19', name: 'U. Yadav', role: 'BOWLER' },
  { id: 'p20', name: 'L. Ferguson', role: 'BOWLER' },
  { id: 'p21', name: 'A. Mishra', role: 'BOWLER' },
  { id: 'p22', name: 'M. Siraj', role: 'BOWLER' },
];

const DEMO_MATCHES = [
  {
    id: 'demo-1',
    homeTeamName: 'Mumbai Titans',
    awayTeamName: 'Kolkata Knights',
    homeTeamId: 'batting-team',
    awayTeamId: 'bowling-team',
    status: 'LIVE' as const,
    oversPerInnings: 20,
    homeScore: 87,
    homeWickets: 2,
    homeOvers: 9.3,
    awayScore: 0,
    awayWickets: 0,
    awayOvers: 0,
  },
  {
    id: 'demo-2',
    homeTeamName: 'Chennai Kings',
    awayTeamName: 'Delhi Capitals',
    homeTeamId: 'batting-team-2',
    awayTeamId: 'bowling-team-2',
    status: 'SCHEDULED' as const,
    oversPerInnings: 20,
    homeScore: 0,
    homeWickets: 0,
    homeOvers: 0,
    awayScore: 0,
    awayWickets: 0,
    awayOvers: 0,
  },
];

const WICKET_TYPES_NEED_FIELDER: WicketType[] = [
  'CAUGHT',
  'RUN_OUT',
  'STUMPED',
];
const WICKET_TYPES_NEED_KEEPER: WicketType[] = ['STUMPED'];

// ─── Helper Functions ──────────────────────────────────────────

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

function getOverBallDisplay(oversFloat: number): { over: number; ball: number; legalBalls: number } {
  const fullOvers = Math.floor(oversFloat);
  const fraction = oversFloat - fullOvers;
  const legalBalls = Math.round(fraction * 10);
  return { over: fullOvers + 1, ball: legalBalls + 1, legalBalls };
}

function formatOvers(oversFloat: number): string {
  const fullOvers = Math.floor(oversFloat);
  const fraction = Math.round((oversFloat - fullOvers) * 10);
  return fraction > 0 ? `${fullOvers}.${fraction}` : `${fullOvers}`;
}

function getPowerplay(overNumber: number): { label: string; active: boolean } | null {
  if (overNumber >= 1 && overNumber <= 6) return { label: 'PP1', active: true };
  if (overNumber >= 7 && overNumber <= 14) return { label: 'PP2', active: overNumber <= 14 };
  return { label: 'PP3', active: true };
}

function calculateCRR(runs: number, overs: number): string {
  if (overs <= 0) return '0.00';
  return (runs / overs).toFixed(2);
}

function calculateRRR(target: number, currentRuns: number, oversLeft: number): string {
  const needed = target - currentRuns;
  if (oversLeft <= 0 || needed <= 0) return '0.00';
  return (needed / oversLeft).toFixed(2);
}

// ─── Animation Variants ────────────────────────────────────────

const buttonTap = {
  tap: { scale: 0.92 },
  transition: { type: 'spring', stiffness: 400, damping: 17 },
};

const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2 },
};

const scaleIn = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.8, opacity: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 20 },
};

const freeHitPulse = {
  animate: {
    scale: [1, 1.05, 1],
    opacity: [1, 0.85, 1],
  },
  transition: {
    duration: 1.2,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

// ─── Sub Components ────────────────────────────────────────────

function BallCircle({ ball }: { ball: LocalBallEvent }) {
  if (ball.isWicket) {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-red-600 text-white text-xs font-bold shadow-md"
      >
        W
      </motion.div>
    );
  }
  if (ball.deliveryType === 'WIDE') {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-500 text-black text-xs font-bold"
      >
        Wd
      </motion.div>
    );
  }
  if (ball.deliveryType === 'NO_BALL') {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-500 text-black text-xs font-bold"
      >
        Nb
      </motion.div>
    );
  }
  if (ball.isSix) {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white text-sm font-bold shadow-lg ring-2 ring-emerald-300/50"
      >
        6
      </motion.div>
    );
  }
  if (ball.isFour) {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-500 text-white text-xs font-bold ring-2 ring-emerald-300/60 shadow-md"
      >
        4
      </motion.div>
    );
  }
  if (ball.runsScored > 0 && ball.runsScored <= 3) {
    return (
      <motion.div
        key={ball.id}
        {...scaleIn}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-bold"
      >
        {ball.runsScored}
      </motion.div>
    );
  }
  // Dot ball
  return (
    <motion.div
      key={ball.id}
      {...scaleIn}
      className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-500 text-white text-xs font-medium"
    >
      0
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────

export default function LiveScoringView() {
  const { selectedMatchId, setSelectedMatchId } = useAppStore();

  // Match list state
  const [matches, setMatches] = useState<
    Array<{
      id: string;
      homeTeamName: string;
      awayTeamName: string;
      homeTeamId: string;
      awayTeamId: string;
      status: string;
      oversPerInnings: number;
      homeScore: number;
      homeWickets: number;
      homeOvers: number;
      awayScore: number;
      awayWickets: number;
      awayOvers: number;
    }>
  >([]);

  // Scoring state
  const [currentOver, setCurrentOver] = useState(1);
  const [currentBall, setCurrentBall] = useState(1);
  const [legalDeliveriesInOver, setLegalDeliveriesInOver] = useState(0);
  const [strikerId, setStrikerId] = useState('p3');
  const [nonStrikerId, setNonStrikerId] = useState('p1');
  const [bowlerId, setBowlerId] = useState('p18');
  const [thisOverBalls, setThisOverBalls] = useState<LocalBallEvent[]>([]);
  const [allBalls, setAllBalls] = useState<LocalBallEvent[]>([]);
  const [isFreeHit, setIsFreeHit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inningsScore, setInningsScore] = useState(87);
  const [inningsWickets, setInningsWickets] = useState(2);
  const [totalLegalBalls, setTotalLegalBalls] = useState(9 * 6 + 3);
  const [target, setTarget] = useState<number | null>(null);
  const [currentInningsNumber, setCurrentInningsNumber] = useState(1);
  const [firstInningsTotal, setFirstInningsTotal] = useState(0);

  // Wicket dialog state
  const [wicketDialogOpen, setWicketDialogOpen] = useState(false);
  const [wicketType, setWicketType] = useState<WicketType>('BOWLED');
  const [wicketBatsmanId, setWicketBatsmanId] = useState('');
  const [wicketFielderId, setWicketFielderId] = useState('');
  const [wicketKeeperId, setWicketKeeperId] = useState('');

  // Review dialog state
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewTeam, setReviewTeam] = useState<'batting' | 'bowling'>('batting');

  // Extra delivery sub-options
  const [extraSubMode, setExtraSubMode] = useState<'none' | 'wide' | 'noball'>('none');

  // Player lists
  const [battingPlayers, setBattingPlayers] = useState<PlayerOption[]>(DEMO_BATTING_PLAYERS);
  const [bowlingPlayers, setBowlingPlayers] = useState<PlayerOption[]>(DEMO_BOWLING_PLAYERS);
  const [outPlayerIds, setOutPlayerIds] = useState<Set<string>>(new Set(['p2']));

  const feedRef = useRef<HTMLDivElement>(null);

  // Demo mode tracking
  const [isDemo, setIsDemo] = useState(true);
  const [activeMatch, setActiveMatch] = useState<(typeof DEMO_MATCHES)[0] | null>(DEMO_MATCHES[0]);

  // ─── Fetch matches on mount ────────────────────────────────
  useEffect(() => {
    async function fetchMatches() {
      try {
        const res = await fetch('/api/matches?status=LIVE');
        const data = await res.json();
        if (data.matches && data.matches.length > 0) {
          const mapped = data.matches.map((m: Match & { homeTeam: { name: string; shortName?: string }; awayTeam: { name: string; shortName?: string } }) => ({
            id: m.id,
            homeTeamName: m.homeTeam?.name || 'Home',
            awayTeamName: m.awayTeam?.name || 'Away',
            homeTeamId: m.homeTeamId,
            awayTeamId: m.awayTeamId,
            status: m.status,
            oversPerInnings: m.oversPerInnings,
            homeScore: m.homeScore,
            homeWickets: m.homeWickets,
            homeOvers: m.homeOvers,
            awayScore: m.awayScore,
            awayWickets: m.awayWickets,
            awayOvers: m.awayOvers,
          }));
          setMatches(mapped);
          setIsDemo(false);
        } else {
          setMatches(DEMO_MATCHES);
          setIsDemo(true);
          if (!activeMatch) setActiveMatch(DEMO_MATCHES[0]);
        }
      } catch {
        setMatches(DEMO_MATCHES);
        setIsDemo(true);
        if (!activeMatch) setActiveMatch(DEMO_MATCHES[0]);
      }
    }
    fetchMatches();
  }, []);

  // ─── Computed values ───────────────────────────────────────
  const totalOversFloat = useMemo(() => {
    const fullOvers = Math.floor(totalLegalBalls / 6);
    const remainder = totalLegalBalls % 6;
    return fullOvers + remainder / 10;
  }, [totalLegalBalls]);

  const oversLeft = useMemo(() => {
    if (!activeMatch) return 0;
    return activeMatch.oversPerInnings - totalOversFloat;
  }, [activeMatch, totalOversFloat]);

  const crr = useMemo(() => calculateCRR(inningsScore, totalOversFloat), [inningsScore, totalOversFloat]);
  const rrr = useMemo(() => {
    if (!target) return '—';
    return calculateRRR(target, inningsScore, oversLeft);
  }, [target, inningsScore, oversLeft]);

  const powerplay = useMemo(() => getPowerplay(currentOver), [currentOver]);

  const thisOverRuns = useMemo(
    () => thisOverBalls.reduce((sum, b) => sum + b.runsScored + b.extraRuns, 0),
    [thisOverBalls]
  );

  const last5Overs = useMemo((): OverSummary[] => {
    const overMap = new Map<number, OverSummary>();
    const recentBalls = [...allBalls].reverse().slice(0, 40); // last ~6 overs worth
    recentBalls.forEach((b) => {
      const isLegal = b.deliveryType !== 'WIDE' && b.deliveryType !== 'NO_BALL';
      const existing = overMap.get(b.overNumber) || {
        overNumber: b.overNumber,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
      };
      existing.runs += b.runsScored + b.extraRuns;
      if (b.isWicket) existing.wickets += 1;
      if (isLegal) existing.legalBalls += 1;
      overMap.set(b.overNumber, existing);
    });
    return Array.from(overMap.values())
      .sort((a, b) => b.overNumber - a.overNumber)
      .slice(0, 5);
  }, [allBalls]);

  const recentBalls = useMemo(
    () => [...allBalls].reverse().slice(0, 10),
    [allBalls]
  );

  const strikerStats = useMemo(() => {
    const strikerBalls = allBalls.filter((b) => b.strikerId === strikerId && b.deliveryType === 'NORMAL');
    const runs = strikerBalls.reduce((s, b) => s + b.runsScored, 0);
    const fours = strikerBalls.filter((b) => b.isFour).length;
    const sixes = strikerBalls.filter((b) => b.isSix).length;
    return { runs, balls: strikerBalls.length, fours, sixes, sr: strikerBalls.length > 0 ? ((runs / strikerBalls.length) * 100).toFixed(1) : '0.0' };
  }, [allBalls, strikerId]);

  const nonStrikerStats = useMemo(() => {
    const nsBalls = allBalls.filter((b) => b.strikerId === nonStrikerId && b.deliveryType === 'NORMAL');
    const runs = nsBalls.reduce((s, b) => s + b.runsScored, 0);
    const fours = nsBalls.filter((b) => b.isFour).length;
    const sixes = nsBalls.filter((b) => b.isSix).length;
    return { runs, balls: nsBalls.length, fours, sixes, sr: nsBalls.length > 0 ? ((runs / nsBalls.length) * 100).toFixed(1) : '0.0' };
  }, [allBalls, nonStrikerId]);

  const availableBatsmen = useMemo(
    () => battingPlayers.filter((p) => !outPlayerIds.has(p.id) && p.id !== strikerId && p.id !== nonStrikerId),
    [battingPlayers, outPlayerIds, strikerId, nonStrikerId]
  );

  const fielderOptions = useMemo(
    () => bowlingPlayers.filter((p) => p.id !== bowlerId),
    [bowlingPlayers, bowlerId]
  );

  const wicketDismissalDesc = useMemo(() => {
    const outPlayer = [...battingPlayers].find((p) => p.id === wicketBatsmanId);
    const bowlerPlayer = [...bowlingPlayers].find((p) => p.id === bowlerId);
    const fielderPlayer = [...bowlingPlayers].find((p) => p.id === wicketFielderId);
    if (!outPlayer) return '';

    switch (wicketType) {
      case 'CAUGHT':
        return `${outPlayer.name} c ${fielderPlayer?.name || '?'} b ${bowlerPlayer?.name || '?'}`;
      case 'CAUGHT_AND_BOWLED':
        return `${outPlayer.name} c & b ${bowlerPlayer?.name || '?'}`;
      case 'RUN_OUT':
        return `${outPlayer.name} run out (${fielderPlayer?.name || '?'}/${bowlerPlayer?.name || '?'})`;
      case 'STUMPED':
        return `${outPlayer.name} st ${fielderPlayer?.name || '?'} b ${bowlerPlayer?.name || '?'}`;
      default:
        return `${outPlayer.name} ${WICKET_TYPE_LABELS[wicketType] || wicketType} ${bowlerPlayer?.name || ''}`.trim();
    }
  }, [wicketType, wicketBatsmanId, wicketFielderId, bowlerId, battingPlayers, bowlingPlayers]);

  // ─── Core Scoring Logic ────────────────────────────────────

  const advanceBall = useCallback(
    (isLegal: boolean) => {
      if (isLegal) {
        const newLegal = legalDeliveriesInOver + 1;
        setLegalDeliveriesInOver(newLegal);
        if (newLegal >= 6) {
          // Over complete
          setCurrentOver((prev) => prev + 1);
          setCurrentBall(1);
          setLegalDeliveriesInOver(0);
          setThisOverBalls([]);
          // Swap striker at end of over
          setStrikerId(nonStrikerId);
          setNonStrikerId(strikerId);
          toast.success('Over Complete!', { description: `Over ${currentOver} ended. ${thisOverRuns} runs.` });
        } else {
          setCurrentBall((prev) => prev + 1);
        }
        setTotalLegalBalls((prev) => prev + 1);
      }
      // Free hit consumed on legal delivery
      if (isLegal && isFreeHit) {
        setIsFreeHit(false);
      }
    },
    [legalDeliveriesInOver, currentOver, thisOverRuns, isFreeHit, nonStrikerId, strikerId]
  );

  const swapIfOdd = useCallback(
    (runs: number) => {
      if (runs % 2 !== 0) {
        setStrikerId(nonStrikerId);
        setNonStrikerId(strikerId);
      }
    },
    [nonStrikerId, strikerId]
  );

  const recordBall = useCallback(
    (event: LocalBallEvent) => {
      setThisOverBalls((prev) => [...prev, event]);
      setAllBalls((prev) => [...prev, event]);
      setInningsScore((prev) => prev + event.runsScored + event.extraRuns);

      if (!isDemo) {
        // Real API call
        fetch(`/api/matches/${selectedMatchId}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            inningsId: 'current',
            overNumber: event.overNumber,
            ballNumber: event.ballNumber,
            runsScored: event.runsScored,
            isFour: event.isFour,
            isSix: event.isSix,
            isWicket: event.isWicket,
            wicketType: event.wicketType,
            deliveryType: event.deliveryType,
            strikerId: event.strikerId,
            nonStrikerId: event.nonStrikerId,
            bowlerId: event.bowlerId,
            extraRuns: event.extraRuns,
            isFreeHit: event.isFreeHit,
          }),
        }).catch(() => {
          toast.error('Failed to sync ball to server');
        });
      }
    },
    [isDemo, selectedMatchId]
  );

  const handleRunScored = useCallback(
    (runs: number) => {
      if (isSubmitting) return;
      setIsSubmitting(true);

      const isFour = runs === 4;
      const isSix = runs === 6;

      const event: LocalBallEvent = {
        id: generateId(),
        overNumber: currentOver,
        ballNumber: currentBall,
        strikerId,
        nonStrikerId,
        bowlerId,
        deliveryType: 'NORMAL',
        runsScored: runs,
        isFour,
        isSix,
        isWicket: false,
        extraRuns: 0,
        isFreeHit,
        resultLabel: runs === 0 ? 'dot ball' : `${runs} run${runs > 1 ? 's' : ''}${isFour ? ' (FOUR!)' : ''}${isSix ? ' (SIX!)' : ''}`,
      };

      recordBall(event);
      swapIfOdd(runs);
      advanceBall(true);

      if (isSix) toast.success('SIX!', { description: 'Massive hit! 🚀' });
      else if (isFour) toast.success('FOUR!', { description: 'Beautiful shot! 🏏' });

      setTimeout(() => setIsSubmitting(false), 150);
    },
    [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit, recordBall, swapIfOdd, advanceBall]
  );

  const handleWide = useCallback(
    (extraRuns: number) => {
      if (isSubmitting) return;
      setIsSubmitting(true);

      const totalRuns = 1 + extraRuns; // wide = 1 + additional runs

      const event: LocalBallEvent = {
        id: generateId(),
        overNumber: currentOver,
        ballNumber: currentBall,
        strikerId,
        nonStrikerId,
        bowlerId,
        deliveryType: 'WIDE',
        runsScored: extraRuns,
        isFour: false,
        isSix: false,
        isWicket: false,
        extraRuns: 1,
        isFreeHit: false,
        resultLabel: `Wide${extraRuns > 0 ? ` +${extraRuns}` : ''}`,
      };

      recordBall(event);
      // Wides don't swap striker (batsmen don't run on a wide unless they do, simplified)
      // No legal delivery, don't advance ball
      setExtraSubMode('none');

      toast.info('Wide ball', { description: `${totalRuns} run(s)` });
      setTimeout(() => setIsSubmitting(false), 150);
    },
    [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, recordBall]
  );

  const handleNoBall = useCallback(
    (extraRuns: number) => {
      if (isSubmitting) return;
      setIsSubmitting(true);

      const totalRuns = 1 + extraRuns;

      const event: LocalBallEvent = {
        id: generateId(),
        overNumber: currentOver,
        ballNumber: currentBall,
        strikerId,
        nonStrikerId,
        bowlerId,
        deliveryType: 'NO_BALL',
        runsScored: extraRuns,
        isFour: extraRuns === 4,
        isSix: false,
        isWicket: false,
        extraRuns: 1,
        isFreeHit: true,
        resultLabel: `No Ball${extraRuns > 0 ? ` +${extraRuns}` : ''}`,
      };

      recordBall(event);
      setIsFreeHit(true);
      setExtraSubMode('none');

      toast.success('No Ball! FREE HIT next!', { description: `${totalRuns} run(s)` });
      setTimeout(() => setIsSubmitting(false), 150);
    },
    [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, recordBall]
  );

  const handleBye = useCallback(
    (runs: number) => {
      if (isSubmitting) return;
      setIsSubmitting(true);

      const event: LocalBallEvent = {
        id: generateId(),
        overNumber: currentOver,
        ballNumber: currentBall,
        strikerId,
        nonStrikerId,
        bowlerId,
        deliveryType: 'BYE',
        runsScored: 0,
        isFour: runs === 4,
        isSix: false,
        isWicket: false,
        extraRuns: runs,
        isFreeHit,
        resultLabel: `${runs} Bye${runs === 4 ? ' (4!)' : ''}`,
      };

      recordBall(event);
      swapIfOdd(runs);
      advanceBall(true);
      setExtraSubMode('none');

      setTimeout(() => setIsSubmitting(false), 150);
    },
    [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit, recordBall, swapIfOdd, advanceBall]
  );

  const handleLegBye = useCallback(
    (runs: number) => {
      if (isSubmitting) return;
      setIsSubmitting(true);

      const event: LocalBallEvent = {
        id: generateId(),
        overNumber: currentOver,
        ballNumber: currentBall,
        strikerId,
        nonStrikerId,
        bowlerId,
        deliveryType: 'LEG_BYE',
        runsScored: 0,
        isFour: runs === 4,
        isSix: false,
        isWicket: false,
        extraRuns: runs,
        isFreeHit,
        resultLabel: `${runs} Leg Bye`,
      };

      recordBall(event);
      swapIfOdd(runs);
      advanceBall(true);
      setExtraSubMode('none');

      setTimeout(() => setIsSubmitting(false), 150);
    },
    [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit, recordBall, swapIfOdd, advanceBall]
  );

  const handleDeadBall = useCallback(() => {
    toast.info('Dead Ball', { description: 'No runs scored. Ball re-bowled.' });
    setExtraSubMode('none');
  }, []);

  const handlePenalty = useCallback(() => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const event: LocalBallEvent = {
      id: generateId(),
      overNumber: currentOver,
      ballNumber: currentBall,
      strikerId,
      nonStrikerId,
      bowlerId,
      deliveryType: 'NORMAL',
      runsScored: 0,
      isFour: false,
      isSix: false,
      isWicket: false,
      extraRuns: 5,
      isFreeHit,
      resultLabel: '5 Penalty runs',
    };

    recordBall(event);
    setExtraSubMode('none');
    toast.warning('Penalty Runs!', { description: '5 penalty runs awarded to batting team.' });
    setTimeout(() => setIsSubmitting(false), 150);
  }, [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit, recordBall]);

  const handleWicketConfirm = useCallback(() => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const outPlayerId = wicketBatsmanId || strikerId;

    const event: LocalBallEvent = {
      id: generateId(),
      overNumber: currentOver,
      ballNumber: currentBall,
      strikerId,
      nonStrikerId,
      bowlerId,
      deliveryType: 'NORMAL',
      runsScored: 0,
      isFour: false,
      isSix: false,
      isWicket: true,
      wicketType,
      extraRuns: 0,
      isFreeHit,
      resultLabel: `WICKET! ${wicketDismissalDesc}`,
    };

    recordBall(event);
    setInningsWickets((prev) => prev + 1);
    setOutPlayerIds((prev) => new Set([...prev, outPlayerId]));

    // Bring in next batsman
    const nextBatsman = availableBatsmen.find((p) => p.id !== nonStrikerId);
    if (nextBatsman) {
      setStrikerId(nextBatsman.id);
    }

    advanceBall(true);
    setWicketDialogOpen(false);
    toast.error('WICKET!', { description: wicketDismissalDesc });

    setTimeout(() => setIsSubmitting(false), 150);
  }, [
    isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit,
    wicketType, wicketBatsmanId, wicketDismissalDesc, availableBatsmen, nonStrikerId, recordBall, advanceBall,
  ]);

  const handleRetired = useCallback(() => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const event: LocalBallEvent = {
      id: generateId(),
      overNumber: currentOver,
      ballNumber: currentBall,
      strikerId,
      nonStrikerId,
      bowlerId,
      deliveryType: 'NORMAL',
      runsScored: 0,
      isFour: false,
      isSix: false,
      isWicket: true,
      wicketType: 'RETIRED_HURT',
      extraRuns: 0,
      isFreeHit,
      resultLabel: `${battingPlayers.find((p) => p.id === strikerId)?.name || 'Batsman'} retired hurt`,
    };

    recordBall(event);
    setOutPlayerIds((prev) => new Set([...prev, strikerId]));
    const nextBatsman = availableBatsmen[0];
    if (nextBatsman) {
      setStrikerId(nextBatsman.id);
    }

    toast.info('Retired', { description: 'Batsman retired hurt.' });
    setTimeout(() => setIsSubmitting(false), 150);
  }, [isSubmitting, currentOver, currentBall, strikerId, nonStrikerId, bowlerId, isFreeHit, battingPlayers, availableBatsmen, recordBall]);

  const handleUndo = useCallback(() => {
    if (allBalls.length === 0) return;

    const lastBall = allBalls[allBalls.length - 1];
    setAllBalls((prev) => prev.slice(0, -1));
    setInningsScore((prev) => Math.max(0, prev - lastBall.runsScored - lastBall.extraRuns));
    if (lastBall.isWicket) {
      setInningsWickets((prev) => Math.max(0, prev - 1));
      setOutPlayerIds((prev) => {
        const next = new Set(prev);
        if (lastBall.strikerId) next.delete(lastBall.strikerId);
        return next;
      });
    }

    // Remove from this over if it belongs
    if (lastBall.overNumber === currentOver) {
      setThisOverBalls((prev) => prev.slice(0, -1));
    }

    toast.info('Undone', { description: `Last ball (${lastBall.resultLabel}) removed.` });
  }, [allBalls, currentOver]);

  const handleMatchSelect = useCallback(
    (matchId: string) => {
      setSelectedMatchId(matchId);
      const match = matches.find((m) => m.id === matchId);
      if (match) {
        setActiveMatch(match as (typeof DEMO_MATCHES)[0]);
        // Reset scoring state
        setCurrentOver(1);
        setCurrentBall(1);
        setLegalDeliveriesInOver(0);
        setThisOverBalls([]);
        setAllBalls([]);
        setIsFreeHit(false);
        setInningsScore(match.homeScore || 0);
        setInningsWickets(match.homeWickets || 0);
        setOutPlayerIds(new Set());
        setExtraSubMode('none');
      }
    },
    [matches, setSelectedMatchId]
  );

  const openWicketDialog = useCallback(() => {
    setWicketBatsmanId(strikerId);
    setWicketType('BOWLED');
    setWicketFielderId('');
    setWicketKeeperId('');
    setWicketDialogOpen(true);
  }, [strikerId]);

  // ─── Render ────────────────────────────────────────────────
  if (matches.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <RefreshCw className="w-8 h-8 mx-auto mb-4 animate-spin text-emerald-500" />
            <p className="text-muted-foreground">Loading matches...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b px-4 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">Live Scoring</h1>
              <p className="text-xs text-muted-foreground">Ball-by-ball engine</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isDemo && (
              <Badge variant="outline" className="text-amber-500 border-amber-500/50 text-xs">
                Demo Mode
              </Badge>
            )}
            {activeMatch?.status === 'LIVE' && (
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Badge className="bg-red-600 text-white text-xs">● LIVE</Badge>
              </motion.div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-3 md:p-4 lg:p-6">
        {/* Match Selector */}
        <div className="mb-4">
          <Select value={activeMatch?.id || ''} onValueChange={handleMatchSelect}>
            <SelectTrigger className="w-full md:w-96 bg-card border-border">
              <SelectValue placeholder="Select a match..." />
            </SelectTrigger>
            <SelectContent>
              {matches.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  <span className="flex items-center gap-2">
                    {m.status === 'LIVE' && <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />}
                    {m.homeTeamName} vs {m.awayTeamName}
                    {m.status === 'LIVE' && ` (${m.homeScore}/${m.homeWickets})`}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {activeMatch && (
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
            {/* ─── LEFT COLUMN: Match Info ─────────────────────── */}
            <div className="lg:col-span-3 space-y-4">
              {/* Match Title */}
              <Card className="py-4 gap-4">
                <CardContent className="px-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      {currentInningsNumber === 1 ? '1st Innings' : '2nd Innings'}
                    </span>
                    {activeMatch.status === 'LIVE' && (
                      <Badge variant="outline" className="text-emerald-500 border-emerald-500/50 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 inline-block animate-pulse" />
                        Live
                      </Badge>
                    )}
                  </div>

                  <div className="text-center">
                    <h2 className="text-lg font-bold leading-tight">
                      {activeMatch.homeTeamName} vs {activeMatch.awayTeamName}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentInningsNumber === 1 ? activeMatch.homeTeamName : activeMatch.awayTeamName} batting
                    </p>
                  </div>

                  {/* Over / Ball display */}
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-center">
                      <div className="text-3xl md:text-4xl font-black tabular-nums text-emerald-500">
                        {currentOver}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Over</div>
                    </div>
                    <Separator orientation="vertical" className="h-12" />
                    <div className="text-center">
                      <div className="text-3xl md:text-4xl font-black tabular-nums">
                        {currentBall}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Ball</div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="bg-emerald-950/50 dark:bg-emerald-950/30 rounded-xl p-4 text-center">
                    <div className="text-4xl md:text-5xl font-black tabular-nums text-white">
                      {inningsScore}
                      <span className="text-emerald-400">/{inningsWickets}</span>
                    </div>
                    <div className="text-sm text-emerald-300/70 mt-1">
                      ({formatOvers(totalOversFloat)} ov)
                    </div>
                  </div>

                  {/* Target */}
                  {target && (
                    <motion.div
                      {...fadeInUp}
                      className="bg-amber-950/40 rounded-xl p-3 text-center border border-amber-500/20"
                    >
                      <p className="text-sm font-semibold text-amber-400">
                        Need {Math.max(0, target - inningsScore)} runs from{' '}
                        {Math.max(0, Math.ceil(oversLeft * 6))} balls
                      </p>
                    </motion.div>
                  )}

                  {/* CRR & RRR */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <div className="text-xs text-muted-foreground mb-1">CRR</div>
                      <div className="text-lg font-bold tabular-nums">{crr}</div>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <div className="text-xs text-muted-foreground mb-1">RRR</div>
                      <div className="text-lg font-bold tabular-nums">{rrr}</div>
                    </div>
                  </div>

                  {/* Powerplay & Free Hit */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {powerplay && (
                      <Badge
                        variant={powerplay.active ? 'default' : 'secondary'}
                        className={
                          powerplay.active
                            ? 'bg-emerald-700 text-white'
                            : 'text-muted-foreground'
                        }
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        {powerplay.label}
                      </Badge>
                    )}
                    {isFreeHit && (
                      <motion.div {...freeHitPulse}>
                        <Badge className="bg-amber-500 text-black font-bold px-3 py-1 text-sm">
                          <Zap className="w-3 h-3 mr-1" />
                          FREE HIT
                        </Badge>
                      </motion.div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ─── CENTER COLUMN: Scoring Controls ────────────── */}
            <div className="lg:col-span-4 space-y-4">
              {/* Batsman & Bowler Selectors */}
              <Card className="py-4 gap-3">
                <CardContent className="px-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium flex items-center gap-1">
                        <Crosshair className="w-3 h-3 text-emerald-500" />
                        Striker
                      </Label>
                      <Select value={strikerId} onValueChange={setStrikerId}>
                        <SelectTrigger className="w-full h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {battingPlayers
                            .filter((p) => !outPlayerIds.has(p.id))
                            .map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Non-Striker</Label>
                      <Select value={nonStrikerId} onValueChange={setNonStrikerId}>
                        <SelectTrigger className="w-full h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {battingPlayers
                            .filter((p) => !outPlayerIds.has(p.id) && p.id !== strikerId)
                            .map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium flex items-center gap-1">
                        <Target className="w-3 h-3 text-red-400" />
                        Bowler
                      </Label>
                      <Select value={bowlerId} onValueChange={setBowlerId}>
                        <SelectTrigger className="w-full h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {bowlingPlayers.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Runs Scoring Pad */}
              <Card className="py-4 gap-3">
                <CardContent className="px-4">
                  <div className="text-xs text-muted-foreground font-medium mb-3 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5" />
                    Scoring Pad
                    {isFreeHit && (
                      <Badge className="bg-amber-500 text-black text-[10px] px-1.5 py-0">
                        FREE HIT
                      </Badge>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    {extraSubMode === 'none' ? (
                      <motion.div
                        key="main-pad"
                        {...fadeInUp}
                        className="grid grid-cols-3 gap-2.5"
                      >
                        {/* Row 1: 0, 1, 2 */}
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(0)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-gray-700 dark:bg-gray-800 hover:bg-gray-600 dark:hover:bg-gray-700 text-white text-2xl md:text-3xl font-black transition-colors shadow-lg disabled:opacity-50"
                          aria-label="Dot ball"
                        >
                          0
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(1)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-2xl md:text-3xl font-black transition-colors shadow-lg disabled:opacity-50"
                          aria-label="1 run"
                        >
                          1
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(2)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-2xl md:text-3xl font-black transition-colors shadow-lg disabled:opacity-50"
                          aria-label="2 runs"
                        >
                          2
                        </motion.button>

                        {/* Row 2: 3, 4, 5 */}
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(3)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-2xl md:text-3xl font-black transition-colors shadow-lg disabled:opacity-50"
                          aria-label="3 runs"
                        >
                          3
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(4)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-2xl md:text-3xl font-black ring-2 ring-emerald-300/60 transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                          aria-label="Four"
                        >
                          4
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(5)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-2xl md:text-3xl font-black transition-colors shadow-lg disabled:opacity-50"
                          aria-label="5 runs"
                        >
                          5
                        </motion.button>

                        {/* Row 3: 6, Wide, No Ball */}
                        <motion.button
                          {...buttonTap}
                          onClick={() => handleRunScored(6)}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-white text-2xl md:text-3xl font-black shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50"
                          aria-label="Six"
                        >
                          6
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => setExtraSubMode('wide')}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white text-base md:text-lg font-bold transition-colors shadow-lg disabled:opacity-50"
                          aria-label="Wide"
                        >
                          Wide
                        </motion.button>
                        <motion.button
                          {...buttonTap}
                          onClick={() => setExtraSubMode('noball')}
                          disabled={isSubmitting}
                          className="h-16 md:h-20 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white text-base md:text-lg font-bold transition-colors shadow-lg disabled:opacity-50"
                          aria-label="No Ball"
                        >
                          No Ball
                        </motion.button>
                      </motion.div>
                    ) : extraSubMode === 'wide' ? (
                      <motion.div
                        key="wide-sub"
                        {...fadeInUp}
                        className="space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-yellow-400">
                            Wide + how many runs?
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setExtraSubMode('none')}
                            className="h-8 text-xs"
                          >
                            <X className="w-3 h-3 mr-1" /> Back
                          </Button>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          {[0, 1, 2, 3, 4].map((r) => (
                            <motion.button
                              key={r}
                              {...buttonTap}
                              onClick={() => handleWide(r)}
                              className="h-14 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white text-xl font-bold transition-colors disabled:opacity-50"
                            >
                              {r === 0 ? '1' : `${1 + r}`}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="noball-sub"
                        {...fadeInUp}
                        className="space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-yellow-400">
                            No Ball + how many runs?
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setExtraSubMode('none')}
                            className="h-8 text-xs"
                          >
                            <X className="w-3 h-3 mr-1" /> Back
                          </Button>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          {[0, 1, 2, 3, 4].map((r) => (
                            <motion.button
                              key={r}
                              {...buttonTap}
                              onClick={() => handleNoBall(r)}
                              className="h-14 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white text-xl font-bold transition-colors disabled:opacity-50"
                            >
                              {r === 0 ? '1' : `${1 + r}`}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>

              {/* Extras Row */}
              <Card className="py-4 gap-3">
                <CardContent className="px-4">
                  <div className="text-xs text-muted-foreground font-medium mb-3">
                    Extras
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    <motion.button
                      {...buttonTap}
                      onClick={() => setExtraSubMode('wide')}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-yellow-600/20 border border-yellow-600/30 text-yellow-500 text-xs font-semibold hover:bg-yellow-600/30 transition-colors disabled:opacity-50"
                    >
                      Wide
                    </motion.button>
                    <motion.button
                      {...buttonTap}
                      onClick={() => setExtraSubMode('noball')}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-yellow-600/20 border border-yellow-600/30 text-yellow-500 text-xs font-semibold hover:bg-yellow-600/30 transition-colors disabled:opacity-50"
                    >
                      No Ball
                    </motion.button>
                    <motion.button
                      {...buttonTap}
                      onClick={() => handleBye(1)}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-gray-600/20 border border-gray-500/30 text-gray-300 text-xs font-semibold hover:bg-gray-600/30 transition-colors disabled:opacity-50"
                    >
                      Bye
                    </motion.button>
                    <motion.button
                      {...buttonTap}
                      onClick={() => handleLegBye(1)}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-gray-600/20 border border-gray-500/30 text-gray-300 text-xs font-semibold hover:bg-gray-600/30 transition-colors disabled:opacity-50"
                    >
                      Leg Bye
                    </motion.button>
                    <motion.button
                      {...buttonTap}
                      onClick={handleDeadBall}
                      className="h-12 rounded-lg bg-gray-600/20 border border-gray-500/30 text-gray-300 text-xs font-semibold hover:bg-gray-600/30 transition-colors"
                    >
                      Dead
                    </motion.button>
                    <motion.button
                      {...buttonTap}
                      onClick={handlePenalty}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-600/30 transition-colors disabled:opacity-50"
                    >
                      Penalty
                    </motion.button>
                  </div>
                </CardContent>
              </Card>

              {/* WICKET Button */}
              <motion.button
                {...buttonTap}
                onClick={openWicketDialog}
                disabled={isSubmitting}
                className="w-full h-14 md:h-16 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-lg md:text-xl font-black shadow-lg shadow-red-600/30 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                aria-label="Record wicket"
              >
                <Skull className="w-5 h-5 md:w-6 md:h-6" />
                WICKET
              </motion.button>

              {/* Special Actions */}
              <div className="grid grid-cols-3 gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.button
                      {...buttonTap}
                      onClick={() => {
                        setIsFreeHit((prev) => !prev);
                        toast.info(isFreeHit ? 'Free Hit removed' : 'Free Hit applied to next delivery');
                      }}
                      className={`h-12 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                        isFreeHit
                          ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                          : 'bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Free Hit
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent>Toggle free hit for next delivery</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.button
                      {...buttonTap}
                      onClick={() => setReviewDialogOpen(true)}
                      className="h-12 rounded-lg bg-gray-600/20 border border-gray-500/30 text-gray-300 text-xs font-semibold hover:bg-gray-600/30 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Review
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent>Record DRS review</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.button
                      {...buttonTap}
                      onClick={handleRetired}
                      disabled={isSubmitting}
                      className="h-12 rounded-lg bg-gray-600/20 border border-gray-500/30 text-gray-300 text-xs font-semibold hover:bg-gray-600/30 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      Retired
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent>Retired hurt / out</TooltipContent>
                </Tooltip>
              </div>

              {/* Undo */}
              <div className="flex justify-center">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleUndo}
                      disabled={allBalls.length === 0}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Undo2 className="w-4 h-4 mr-1.5" />
                      Undo Last Ball
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove the last recorded ball</TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* ─── RIGHT COLUMN: Current Over & Recent ────────── */}
            <div className="lg:col-span-3 space-y-4">
              {/* This Over */}
              <Card className="py-4 gap-3">
                <CardHeader className="px-4 pt-0 pb-0">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <CircleDot className="w-4 h-4 text-emerald-500" />
                    This Over
                    <span className="ml-auto text-xs font-normal text-muted-foreground">
                      {thisOverRuns} runs
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4">
                  <div className="flex items-center gap-2 min-h-[44px] flex-wrap">
                    {thisOverBalls.length === 0 ? (
                      <span className="text-sm text-muted-foreground italic">
                        No balls bowled in this over yet
                      </span>
                    ) : (
                      <AnimatePresence mode="popLayout">
                        {thisOverBalls.map((ball) => (
                          <BallCircle key={ball.id} ball={ball} />
                        ))}
                      </AnimatePresence>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Last 5 Overs */}
              <Card className="py-4 gap-3">
                <CardHeader className="px-4 pt-0 pb-0">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Timer className="w-4 h-4 text-emerald-500" />
                    Last 5 Overs
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4">
                  <ScrollArea className="max-h-48">
                    <div className="space-y-1.5">
                      {last5Overs.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">No over data yet</p>
                      ) : (
                        last5Overs.map((over) => (
                          <div
                            key={over.overNumber}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
                              over.overNumber === currentOver
                                ? 'bg-emerald-600/20 border border-emerald-500/30'
                                : 'bg-muted/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-bold tabular-nums w-12">
                                Ov {over.overNumber}
                              </span>
                              <span className="tabular-nums font-semibold">
                                {over.runs} runs
                              </span>
                              {over.wickets > 0 && (
                                <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                  {over.wickets}W
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              Econ {over.legalBalls > 0 ? (over.runs / (over.legalBalls / 6)).toFixed(1) : '0.0'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Current Batsmen Scorecard */}
              <Card className="py-4 gap-3">
                <CardHeader className="px-4 pt-0 pb-0">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-500" />
                    At the Crease
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4">
                  <div className="space-y-2">
                    {/* Striker */}
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-600/10 border border-emerald-500/20">
                      <div className="flex items-center gap-2">
                        <Crosshair className="w-3.5 h-3.5 text-emerald-500" />
                        <div>
                          <p className="text-sm font-semibold">
                            {battingPlayers.find((p) => p.id === strikerId)?.name || '—'}
                          </p>
                          <p className="text-[10px] text-emerald-500 font-medium">striker</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <div className="text-right">
                          <span className="font-bold text-base">{strikerStats.runs}</span>
                          <span className="text-muted-foreground">({strikerStats.balls})</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
                          <span className="text-emerald-400">{strikerStats.fours}×4</span>
                          <span className="text-emerald-300">{strikerStats.sixes}×6</span>
                        </div>
                        <span className="font-medium w-12 text-right">{strikerStats.sr}</span>
                      </div>
                    </div>

                    {/* Non-Striker */}
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5" />
                        <div>
                          <p className="text-sm font-medium">
                            {battingPlayers.find((p) => p.id === nonStrikerId)?.name || '—'}
                          </p>
                          <p className="text-[10px] text-muted-foreground">non-striker</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <div className="text-right">
                          <span className="font-bold text-base">{nonStrikerStats.runs}</span>
                          <span className="text-muted-foreground">({nonStrikerStats.balls})</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
                          <span className="text-emerald-400">{nonStrikerStats.fours}×4</span>
                          <span className="text-emerald-300">{nonStrikerStats.sixes}×6</span>
                        </div>
                        <span className="font-medium w-12 text-right">{nonStrikerStats.sr}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Balls Feed */}
              <Card className="py-4 gap-3">
                <CardHeader className="px-4 pt-0 pb-0">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-500" />
                    Recent Deliveries
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4">
                  <ScrollArea className="max-h-64">
                    <div ref={feedRef} className="space-y-1">
                      {recentBalls.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic py-2">
                          No deliveries recorded yet. Start scoring!
                        </p>
                      ) : (
                        recentBalls.map((ball, idx) => (
                          <motion.div
                            key={ball.id}
                            initial={idx === 0 ? { opacity: 0, x: -10 } : false}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground tabular-nums w-10 font-mono">
                                {ball.overNumber}.{ball.ballNumber}
                              </span>
                              {ball.isWicket ? (
                                <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                  {WICKET_TYPE_LABELS[ball.wicketType || 'BOWLED'] || 'W'}
                                </Badge>
                              ) : ball.isSix ? (
                                <Badge className="bg-emerald-500 text-white text-[10px] px-1.5 py-0">
                                  SIX
                                </Badge>
                              ) : ball.isFour ? (
                                <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0">
                                  FOUR
                                </Badge>
                              ) : ball.deliveryType === 'WIDE' ? (
                                <Badge className="bg-yellow-500 text-black text-[10px] px-1.5 py-0">
                                  WD
                                </Badge>
                              ) : ball.deliveryType === 'NO_BALL' ? (
                                <Badge className="bg-yellow-500 text-black text-[10px] px-1.5 py-0">
                                  NB
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-xs">
                                  {ball.runsScored === 0 ? 'dot' : `${ball.runsScored} run${ball.runsScored > 1 ? 's' : ''}`}
                                </span>
                              )}
                            </div>
                            <span className="font-semibold tabular-nums">
                              {ball.runsScored + ball.extraRuns}
                            </span>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      {/* ─── Wicket Dialog ──────────────────────────────────── */}
      <Dialog open={wicketDialogOpen} onOpenChange={setWicketDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <Skull className="w-5 h-5" />
              Record Wicket
            </DialogTitle>
            <DialogDescription>
              Select the wicket type and fielders involved
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Wicket Type */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Wicket Type</Label>
              <Select value={wicketType} onValueChange={(v) => setWicketType(v as WicketType)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(WICKET_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Who is out? */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Who is out?</Label>
              <Select value={wicketBatsmanId} onValueChange={setWicketBatsmanId}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {battingPlayers
                    .filter((p) => !outPlayerIds.has(p.id))
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} {p.id === strikerId ? '(striker)' : '(non-striker)'}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Fielder (for caught, run out, stumped) */}
            {WICKET_TYPES_NEED_FIELDER.includes(wicketType) && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  {wicketType === 'STUMPED' ? 'Keeper' : 'Fielder'}
                </Label>
                <Select value={wicketFielderId} onValueChange={setWicketFielderId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select fielder..." />
                  </SelectTrigger>
                  <SelectContent>
                    {fielderOptions.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Keeper (for stumped) */}
            {WICKET_TYPES_NEED_KEEPER.includes(wicketType) && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Wicket-Keeper</Label>
                <Select value={wicketKeeperId} onValueChange={setWicketKeeperId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select keeper..." />
                  </SelectTrigger>
                  <SelectContent>
                    {bowlingPlayers.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Dismissal Description */}
            {wicketBatsmanId && (
              <div className="bg-red-950/30 border border-red-500/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Auto-generated description:</p>
                <p className="text-sm font-medium text-red-400">{wicketDismissalDesc}</p>
              </div>
            )}

            {/* Free Hit Warning */}
            {isFreeHit && wicketType !== 'RUN_OUT' && (
              <div className="bg-amber-950/40 border border-amber-500/30 rounded-lg p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-400">Free Hit Active!</p>
                  <p className="text-xs text-amber-400/70 mt-0.5">
                    Only run-out is possible on a free hit delivery. The current wicket type may be invalid.
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setWicketDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleWicketConfirm}
              disabled={!wicketBatsmanId || (WICKET_TYPES_NEED_FIELDER.includes(wicketType) && !wicketFielderId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Confirm Wicket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Review Dialog ──────────────────────────────────── */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-emerald-500" />
              DRS Review
            </DialogTitle>
            <DialogDescription>
              Record a Decision Review System call
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Reviewing Team</Label>
              <Select value={reviewTeam} onValueChange={(v) => setReviewTeam(v as 'batting' | 'bowling')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="batting">Batting Side</SelectItem>
                  <SelectItem value="bowling">Bowling Side</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground text-center">
              Review recorded for {reviewTeam === 'batting' ? activeMatch?.homeTeamName : activeMatch?.awayTeamName}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast.info('DRS Review', { description: `${reviewTeam} team has taken a review.` });
                setReviewDialogOpen(false);
              }}
            >
              Record Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
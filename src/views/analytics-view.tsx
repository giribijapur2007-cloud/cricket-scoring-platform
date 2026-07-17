'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Zap,
  Flame,
  Gauge,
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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/store/app-store';
import type { NavItem } from '@/lib/types';

// ─── Chart Color Palette ──────────────────────────────────────────────────

const CHART_COLORS = ['#059669', '#d97706', '#dc2626', '#06b6d4', '#ea580c'];
const PIE_COLORS = ['#059669', '#d97706', '#dc2626', '#06b6d4', '#ea580c', '#8b5cf6'];

// ─── Animation Variants ───────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// ─── Mock Data ────────────────────────────────────────────────────────────

const runsPerMatch = [
  { match: 'Match 1', runs: 287, wickets: 8 },
  { match: 'Match 2', runs: 312, wickets: 6 },
  { match: 'Match 3', runs: 198, wickets: 10 },
  { match: 'Match 4', runs: 345, wickets: 5 },
  { match: 'Match 5', runs: 267, wickets: 9 },
];

const matchResults = [
  { name: 'Home Win', value: 35 },
  { name: 'Away Win', value: 28 },
  { name: 'Tie', value: 5 },
  { name: 'No Result', value: 7 },
];

const runsTrend = [
  { match: 'M1', home: 145, away: 142 },
  { match: 'M2', home: 178, away: 134 },
  { match: 'M3', home: 89, away: 109 },
  { match: 'M4', home: 195, away: 150 },
  { match: 'M5', home: 132, away: 135 },
];

const battingRadarData = [
  { metric: 'Runs', 'Virat K.': 92, 'Rohit S.': 85, 'Rahul S.': 70 },
  { metric: 'Average', 'Virat K.': 78, 'Rohit S.': 72, 'Rahul S.': 60 },
  { metric: 'SR', 'Virat K.': 88, 'Rohit S.': 95, 'Rahul S.': 75 },
  { metric: '4s', 'Virat K.': 80, 'Rohit S.': 90, 'Rahul S.': 55 },
  { metric: '6s', 'Virat K.': 65, 'Rohit S.': 95, 'Rahul S.': 50 },
  { metric: 'Balls', 'Virat K.': 85, 'Rohit S.': 80, 'Rahul S.': 72 },
];

const topRunScorers = [
  { name: 'Rohit Sharma', runs: 876 },
  { name: 'Virat Kohli', runs: 853 },
  { name: 'Rahul Sharma', runs: 721 },
  { name: 'Shubman Gill', runs: 654 },
  { name: 'Suryakumar Yadav', runs: 612 },
  { name: 'Hardik Pandya', runs: 589 },
  { name: 'Ravindra Jadeja', runs: 534 },
  { name: 'KL Rahul', runs: 498 },
  { name: 'MS Dhoni', runs: 445 },
  { name: 'Rishabh Pant', runs: 398 },
];

const runDistribution = [
  { name: 'Singles', value: 35, color: CHART_COLORS[0] },
  { name: 'Doubles', value: 20, color: CHART_COLORS[1] },
  { name: 'Triples', value: 5, color: CHART_COLORS[2] },
  { name: 'Fours', value: 25, color: CHART_COLORS[3] },
  { name: 'Sixes', value: 10, color: CHART_COLORS[4] },
  { name: 'Extras', value: 5, color: '#8b5cf6' },
];

const topWicketTakers = [
  { name: 'Jasprit Bumrah', wickets: 28, economy: 6.2 },
  { name: 'Kuldeep Yadav', wickets: 24, economy: 7.1 },
  { name: 'Mohammed Siraj', wickets: 21, economy: 7.8 },
  { name: 'Yuzvendra Chahal', wickets: 19, economy: 8.0 },
  { name: 'Bhuvneshwar Kumar', wickets: 17, economy: 6.9 },
  { name: 'Hardik Pandya', wickets: 15, economy: 8.5 },
  { name: 'Ravindra Jadeja', wickets: 14, economy: 7.3 },
  { name: 'Rahul Sharma', wickets: 12, economy: 7.6 },
];

const economyTrend = [
  { match: 'M1', 'Bumrah': 5.4, 'Kuldeep': 6.8, 'Siraj': 7.2 },
  { match: 'M2', 'Bumrah': 4.9, 'Kuldeep': 7.1, 'Siraj': 8.1 },
  { match: 'M3', 'Bumrah': 6.2, 'Kuldeep': 6.5, 'Siraj': 7.8 },
  { match: 'M4', 'Bumrah': 5.8, 'Kuldeep': 7.8, 'Siraj': 8.3 },
  { match: 'M5', 'Bumrah': 6.0, 'Kuldeep': 7.2, 'Siraj': 7.5 },
];

const wicketTypes = [
  { name: 'Bowled', value: 25 },
  { name: 'Caught', value: 40 },
  { name: 'LBW', value: 15 },
  { name: 'Run Out', value: 12 },
  { name: 'Stumped', value: 5 },
  { name: 'Others', value: 3 },
];

const teamComparisonRadar = [
  { metric: 'Batting Avg', 'Mumbai Stars': 85, 'Delhi Dynamos': 72 },
  { metric: 'Bowling Econ', 'Mumbai Stars': 70, 'Delhi Dynamos': 80 },
  { metric: 'Fielding', 'Mumbai Stars': 88, 'Delhi Dynamos': 75 },
  { metric: 'Powerplay', 'Mumbai Stars': 78, 'Delhi Dynamos': 82 },
  { metric: 'Death Overs', 'Mumbai Stars': 90, 'Delhi Dynamos': 65 },
];

const headToHead = [
  { stat: 'Wins', 'Mumbai Stars': 8, 'Delhi Dynamos': 5 },
  { stat: 'Losses', 'Mumbai Stars': 5, 'Delhi Dynamos': 8 },
  { stat: 'Ties', 'Mumbai Stars': 1, 'Delhi Dynamos': 1 },
];

const playerComparisonData = [
  { metric: 'Runs', p1: 0, p2: 0 },
  { metric: 'Average', p1: 0, p2: 0 },
  { metric: 'SR', p1: 0, p2: 0 },
  { metric: '4s', p1: 0, p2: 0 },
  { metric: '6s', p1: 0, p2: 0 },
  { metric: 'Matches', p1: 0, p2: 0 },
];

const playerOptions = [
  { id: '1', name: 'Virat Kohli', runs: 853, avg: 71.1, sr: 138.5, fours: 78, sixes: 32, matches: 12 },
  { id: '2', name: 'Rohit Sharma', runs: 876, avg: 73.0, sr: 145.2, fours: 92, sixes: 45, matches: 12 },
  { id: '3', name: 'Rahul Sharma', runs: 721, avg: 60.1, sr: 125.8, fours: 55, sixes: 28, matches: 12 },
  { id: '4', name: 'Shubman Gill', runs: 654, avg: 54.5, sr: 132.1, fours: 62, sixes: 18, matches: 12 },
  { id: '5', name: 'Suryakumar Yadav', runs: 612, avg: 51.0, sr: 155.3, fours: 48, sixes: 38, matches: 12 },
  { id: '6', name: 'Hardik Pandya', runs: 589, avg: 49.1, sr: 162.4, fours: 42, sixes: 35, matches: 12 },
  { id: '7', name: 'Ravindra Jadeja', runs: 534, avg: 44.5, sr: 118.2, fours: 50, sixes: 15, matches: 12 },
  { id: '8', name: 'KL Rahul', runs: 498, avg: 41.5, sr: 128.7, fours: 45, sixes: 20, matches: 12 },
];

// ─── Summary Stats ────────────────────────────────────────────────────────

const summaryStats = [
  { label: 'Total Runs Scored', value: '15,678', trend: '+12.5%', up: true, icon: Target, color: 'text-emerald-500' },
  { label: 'Total Wickets Taken', value: '842', trend: '+8.3%', up: true, icon: Flame, color: 'text-amber-500' },
  { label: 'Average Team Score', value: '167', trend: '-2.1%', up: false, icon: Gauge, color: 'text-cyan-500' },
  { label: 'Highest Individual Score', value: '195', trend: '+5.4%', up: true, icon: Zap, color: 'text-orange-500' },
];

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

// ─── Pie Label ────────────────────────────────────────────────────────────

const RADIAN = Math.PI / 180;

function renderPieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: { cx: number; cy: number; midAngle: number; innerRadius: number; outerRadius: number; percent: number; name: string }) {
  const radius = innerRadius + (outerRadius - innerRadius) * 1.3;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.05) return null;
  return (
    <text x={x} y={y} fill="currentColor" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-[11px] fill-muted-foreground">
      {name} ({(percent * 100).toFixed(0)}%)
    </text>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────

export function AnalyticsView() {
  const [player1, setPlayer1] = useState('1');
  const [player2, setPlayer2] = useState('2');

  const p1Data = playerOptions.find((p) => p.id === player1) || playerOptions[0];
  const p2Data = playerOptions.find((p) => p.id === player2) || playerOptions[1];

  const comparisonRadarData = [
    { metric: 'Runs', [p1Data.name]: p1Data.runs, [p2Data.name]: p2Data.runs },
    { metric: 'Average', [p1Data.name]: p1Data.avg, [p2Data.name]: p2Data.avg },
    { metric: 'SR', [p1Data.name]: p1Data.sr, [p2Data.name]: p2Data.sr },
    { metric: '4s', [p1Data.name]: p1Data.fours, [p2Data.name]: p2Data.fours },
    { metric: '6s', [p1Data.name]: p1Data.sixes, [p2Data.name]: p2Data.sixes },
    { metric: 'Matches', [p1Data.name]: p1Data.matches, [p2Data.name]: p2Data.matches },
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
            <BarChart3 className="h-5 w-5 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
            <p className="text-sm text-muted-foreground">Comprehensive tournament and player insights</p>
          </div>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summaryStats.map((stat) => (
          <Card key={stat.label} className="relative overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground sm:text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                </div>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <stat.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1">
                {stat.up ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                )}
                <span className={`text-xs font-medium ${stat.up ? 'text-emerald-500' : 'text-red-500'}`}>
                  {stat.trend}
                </span>
                <span className="text-xs text-muted-foreground">vs last period</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs defaultValue="tournament" className="space-y-4">
          <TabsList className="flex w-full flex-wrap gap-1">
            <TabsTrigger value="tournament" className="flex-1 min-w-0 text-xs sm:text-sm">Tournament</TabsTrigger>
            <TabsTrigger value="batting" className="flex-1 min-w-0 text-xs sm:text-sm">Batting</TabsTrigger>
            <TabsTrigger value="bowling" className="flex-1 min-w-0 text-xs sm:text-sm">Bowling</TabsTrigger>
            <TabsTrigger value="team" className="flex-1 min-w-0 text-xs sm:text-sm">Team</TabsTrigger>
            <TabsTrigger value="player" className="flex-1 min-w-0 text-xs sm:text-sm">Player</TabsTrigger>
          </TabsList>

          {/* ─── Tab 1: Tournament Overview ─── */}
          <TabsContent value="tournament" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Bar Chart: Runs per match */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Runs Per Match</CardTitle>
                  <CardDescription>Total runs scored in each match</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={runsPerMatch}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="match" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Bar dataKey="runs" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Runs" />
                        <Bar dataKey="wickets" fill={CHART_COLORS[1]} radius={[4, 4, 0, 0]} name="Wickets" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Pie Chart: Match Results */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Match Results Distribution</CardTitle>
                  <CardDescription>Breakdown of all match outcomes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={matchResults}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          innerRadius={40}
                          dataKey="value"
                          label={renderPieLabel}
                          labelLine={false}
                          paddingAngle={3}
                        >
                          {matchResults.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Area Chart: Runs Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Runs Trend Across Matches</CardTitle>
                <CardDescription>Team scoring patterns throughout the tournament</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={runsTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="match" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend />
                      <Area type="monotone" dataKey="home" stackId="1" stroke={CHART_COLORS[0]} fill={CHART_COLORS[0]} fillOpacity={0.3} name="Home Team" />
                      <Area type="monotone" dataKey="away" stackId="2" stroke={CHART_COLORS[1]} fill={CHART_COLORS[1]} fillOpacity={0.3} name="Away Team" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Tab 2: Batting Analysis ─── */}
          <TabsContent value="batting" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Radar Chart: Top 3 Batsmen */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Top 3 Batsmen Comparison</CardTitle>
                  <CardDescription>Normalized metrics across key batting indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={battingRadarData} outerRadius={100}>
                        <PolarGrid className="stroke-border" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                        <Radar name="Virat K." dataKey="Virat K." stroke={CHART_COLORS[0]} fill={CHART_COLORS[0]} fillOpacity={0.2} />
                        <Radar name="Rohit S." dataKey="Rohit S." stroke={CHART_COLORS[1]} fill={CHART_COLORS[1]} fillOpacity={0.2} />
                        <Radar name="Rahul S." dataKey="Rahul S." stroke={CHART_COLORS[2]} fill={CHART_COLORS[2]} fillOpacity={0.2} />
                        <Legend />
                        <Tooltip content={<ChartTooltip />} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Pie Chart: Run Distribution */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Run Distribution</CardTitle>
                  <CardDescription>How runs are scored across all matches</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={runDistribution}
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          innerRadius={45}
                          dataKey="value"
                          label={renderPieLabel}
                          labelLine={false}
                          paddingAngle={2}
                        >
                          {runDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Horizontal Bar: Top 10 Run Scorers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Top 10 Run Scorers</CardTitle>
                <CardDescription>Highest run accumulators in the tournament</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topRunScorers} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis type="category" dataKey="name" width={110} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="runs" fill={CHART_COLORS[0]} radius={[0, 4, 4, 0]} name="Runs" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Tab 3: Bowling Analysis ─── */}
          <TabsContent value="bowling" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Bar Chart: Top Wicket Takers */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Top Wicket Takers</CardTitle>
                  <CardDescription>Most successful bowlers by wickets</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topWicketTakers}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} angle={-25} textAnchor="end" height={60} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Bar dataKey="wickets" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} name="Wickets" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Pie Chart: Wicket Types */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Wicket Types Distribution</CardTitle>
                  <CardDescription>Breakdown of dismissal methods</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={wicketTypes}
                          cx="50%"
                          cy="50%"
                          outerRadius={85}
                          innerRadius={42}
                          dataKey="value"
                          label={renderPieLabel}
                          labelLine={false}
                          paddingAngle={2}
                        >
                          {wicketTypes.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Line Chart: Economy Rates */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Economy Rates Across Matches</CardTitle>
                <CardDescription>Top 3 bowlers economy trends per match</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={economyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="match" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend />
                      <Line type="monotone" dataKey="Bumrah" stroke={CHART_COLORS[0]} strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="Kuldeep" stroke={CHART_COLORS[1]} strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="Siraj" stroke={CHART_COLORS[2]} strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Tab 4: Team Comparison ─── */}
          <TabsContent value="team" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Radar Chart: Team Comparison */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Team Comparison</CardTitle>
                  <CardDescription>Mumbai Stars vs Delhi Dynamos — key metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={teamComparisonRadar} outerRadius={100}>
                        <PolarGrid className="stroke-border" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                        <Radar name="Mumbai Stars" dataKey="Mumbai Stars" stroke={CHART_COLORS[0]} fill={CHART_COLORS[0]} fillOpacity={0.2} />
                        <Radar name="Delhi Dynamos" dataKey="Delhi Dynamos" stroke={CHART_COLORS[3]} fill={CHART_COLORS[3]} fillOpacity={0.2} />
                        <Legend />
                        <Tooltip content={<ChartTooltip />} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Grouped Bar: Head to Head */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Head-to-Head Record</CardTitle>
                  <CardDescription>Win/loss/tie comparison between teams</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={headToHead}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="stat" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Bar dataKey="Mumbai Stars" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Delhi Dynamos" fill={CHART_COLORS[3]} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Head to Head Table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Head-to-Head Summary</CardTitle>
                <CardDescription>Detailed match-up statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Team</TableHead>
                      <TableHead className="text-right">Wins</TableHead>
                      <TableHead className="text-right">Losses</TableHead>
                      <TableHead className="text-right">Ties</TableHead>
                      <TableHead className="text-right">Win %</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Mumbai Stars</TableCell>
                      <TableCell className="text-right">8</TableCell>
                      <TableCell className="text-right">5</TableCell>
                      <TableCell className="text-right">1</TableCell>
                      <TableCell className="text-right"><Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10">57.1%</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Delhi Dynamos</TableCell>
                      <TableCell className="text-right">5</TableCell>
                      <TableCell className="text-right">8</TableCell>
                      <TableCell className="text-right">1</TableCell>
                      <TableCell className="text-right"><Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/10">35.7%</Badge></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Tab 5: Player Comparison ─── */}
          <TabsContent value="player" className="space-y-4">
            {/* Player Selectors */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Compare Players</CardTitle>
                <CardDescription>Select two players to compare their statistics side by side</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Player 1</label>
                    <Select value={player1} onValueChange={setPlayer1}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {playerOptions.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Player 2</label>
                    <Select value={player2} onValueChange={setPlayer2}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {playerOptions.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Side-by-side Stats Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Player 1 Card */}
              <Card className="border-l-4 border-l-emerald-500">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm sm:text-base truncate">{p1Data.name}</h3>
                    <Separator />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-muted-foreground">Runs</p>
                        <p className="text-lg font-bold">{p1Data.runs}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Average</p>
                        <p className="text-lg font-bold">{p1Data.avg}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">SR</p>
                        <p className="text-lg font-bold">{p1Data.sr}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Matches</p>
                        <p className="text-lg font-bold">{p1Data.matches}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-3 text-xs">
                      <span className="text-muted-foreground">4s: <strong className="text-foreground">{p1Data.fours}</strong></span>
                      <span className="text-muted-foreground">6s: <strong className="text-foreground">{p1Data.sixes}</strong></span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Player 2 Card */}
              <Card className="border-l-4 border-l-cyan-500">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-sm sm:text-base truncate">{p2Data.name}</h3>
                    <Separator />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-muted-foreground">Runs</p>
                        <p className="text-lg font-bold">{p2Data.runs}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Average</p>
                        <p className="text-lg font-bold">{p2Data.avg}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">SR</p>
                        <p className="text-lg font-bold">{p2Data.sr}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Matches</p>
                        <p className="text-lg font-bold">{p2Data.matches}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-3 text-xs">
                      <span className="text-muted-foreground">4s: <strong className="text-foreground">{p2Data.fours}</strong></span>
                      <span className="text-muted-foreground">6s: <strong className="text-foreground">{p2Data.sixes}</strong></span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Radar Chart: Player Comparison */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Player Comparison Radar</CardTitle>
                <CardDescription>{p1Data.name} vs {p2Data.name} across key metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 sm:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={comparisonRadarData} outerRadius={110}>
                      <PolarGrid className="stroke-border" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                      <Radar name={p1Data.name} dataKey={p1Data.name} stroke={CHART_COLORS[0]} fill={CHART_COLORS[0]} fillOpacity={0.2} />
                      <Radar name={p2Data.name} dataKey={p2Data.name} stroke={CHART_COLORS[3]} fill={CHART_COLORS[3]} fillOpacity={0.2} />
                      <Legend />
                      <Tooltip content={<ChartTooltip />} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}

export default AnalyticsView;
export const NAV_ITEMS = [
  { id: 'landing', label: 'Home', icon: 'Home' },
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'matches', label: 'Match Center', icon: 'Swords' },
  { id: 'live-scoring', label: 'Live Scoring', icon: 'PenTool' },
  { id: 'teams', label: 'Teams', icon: 'Users' },
  { id: 'players', label: 'Players', icon: 'User' },
  { id: 'tournaments', label: 'Tournaments', icon: 'Trophy' },
  { id: 'analytics', label: 'Analytics', icon: 'BarChart3' },
  { id: 'admin', label: 'Admin', icon: 'Shield' },
] as const;

export type NavItem = (typeof NAV_ITEMS)[number]['id'];

export const MATCH_STATUS_COLORS: Record<string, string> = {
  LIVE: 'bg-red-500 text-white',
  SCHEDULED: 'bg-yellow-500 text-black',
  COMPLETED: 'bg-emerald-500 text-white',
  ABANDONED: 'bg-gray-500 text-white',
  NO_RESULT: 'bg-gray-500 text-white',
  TIED: 'bg-orange-500 text-white',
  RAIN_DELAY: 'bg-blue-400 text-white',
};

export const PLAYER_ROLE_COLORS: Record<string, string> = {
  BATSMAN: 'bg-amber-500/10 text-amber-600',
  BOWLER: 'bg-red-500/10 text-red-600',
  ALLROUNDER: 'bg-emerald-500/10 text-emerald-600',
  WICKETKEEPER: 'bg-purple-500/10 text-purple-600',
};

export const WICKET_TYPE_LABELS: Record<string, string> = {
  BOWLED: 'Bowled', CAUGHT: 'Caught', LBW: 'LBW', RUN_OUT: 'Run Out',
  STUMPED: 'Stumped', HIT_WICKET: 'Hit Wicket', CAUGHT_AND_BOWLED: 'C&B',
  RETIRED_HURT: 'Retired Hurt', RETIRED_OUT: 'Retired Out', TIMED_OUT: 'Timed Out',
  OBSTRUCTING_FIELD: 'Obstructing Field', HANDLED_BALL: 'Handled Ball', MANKAD: 'Mankad',
};
// User Roles
export type UserRole = 'ADMIN' | 'ASSOCIATION_ADMIN' | 'TOURNAMENT_ORGANIZER' | 'CLUB' | 'TEAM_OWNER' | 'CAPTAIN' | 'SCORER' | 'PLAYER' | 'UMPIRE' | 'VIEWER' | 'GUEST';

// Match Status
export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'ABANDONED' | 'NO_RESULT' | 'TIED' | 'RAIN_DELAY';

// Tournament Format
export type TournamentFormat = 'LEAGUE' | 'KNOCKOUT' | 'ROUND_ROBIN' | 'SUPER_LEAGUE' | 'DOUBLE_ELIMINATION';

// Tournament Status
export type TournamentStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'CANCELLED';

// Player Role
export type PlayerRole = 'BATSMAN' | 'BOWLER' | 'ALLROUNDER' | 'WICKETKEEPER';

// Delivery Types
export type DeliveryType = 'NORMAL' | 'WIDE' | 'NO_BALL' | 'WIDE_NO_BALL' | 'BYE' | 'LEG_BYE' | 'DEAD_BALL' | 'FREE_HIT';

// Wicket Types  
export type WicketType = 'BOWLED' | 'CAUGHT' | 'LBW' | 'RUN_OUT' | 'STUMPED' | 'HIT_WICKET' | 'CAUGHT_AND_BOWLED' | 'RETIRED_HURT' | 'RETIRED_OUT' | 'TIMED_OUT' | 'OBSTRUCTING_FIELD' | 'HANDLED_BALL' | 'MANKAD';

// API Response Types
export interface ApiResponse<T> { success: boolean; data?: T; error?: string; message?: string; }

export interface User { id: string; email: string; name: string; phone?: string; avatar?: string; role: UserRole; isVerified: boolean; }

export interface Team { id: string; name: string; shortName?: string; logo?: string; jerseyColor?: string; city?: string; country: string; description?: string; _count?: { players: number }; players?: TeamPlayer[]; }

export interface TeamPlayer { id: string; teamId: string; playerId: string; battingOrder?: number; bowlingOrder?: number; role: string; jerseyNumber?: number; player?: PlayerProfile; }

export interface PlayerProfile { id: string; userId: string; firstName: string; lastName: string; battingStyle: string; bowlingStyle?: string; primaryRole: string; rank?: number; followersCount: number; followingCount: number; }

export interface Match { id: string; tournamentId?: string; round?: string; matchNumber?: number; homeTeamId: string; awayTeamId: string; scheduledDate: string; scheduledTime?: string; oversPerInnings: number; status: MatchStatus; result?: string; resultDescription?: string; homeScore: number; homeWickets: number; homeOvers: number; awayScore: number; awayWickets: number; awayOvers: number; tossWinnerId?: string; tossDecision?: string; manOfTheMatch?: string; winnerId?: string; homeTeam?: Team; awayTeam?: Team; winner?: Team; tossWinner?: Team; ground?: Ground; tournament?: Tournament; innings?: Innings[]; ballByBall?: BallEvent[]; commentary?: Commentary[]; }

export interface Innings { id: string; matchId: string; battingTeamId: string; bowlingTeamId: string; inningsNumber: number; runs: number; wickets: number; overs: number; balls: number; extras: number; wides: number; noBalls: number; target?: number; isCompleted: boolean; batting?: BattingInnings[]; bowling?: BowlingInnings[]; battingTeam?: Team; bowlingTeam?: Team; ballByBall?: BallEvent[]; fow?: FallOfWicket[]; }

export interface BattingInnings { id: string; playerId: string; teamId: string; battingOrder: number; runs: number; balls: number; fours: number; sixes: number; isOut: boolean; dismissalType?: string; dismissalBowlerId?: string; dismissalFielderId?: string; dismissalKeeperId?: string; strikeRate?: number; player?: PlayerProfile & { user?: { name: string; avatar?: string } }; }

export interface BowlingInnings { id: string; playerId: string; teamId: string; overs: number; balls: number; maidens: number; runs: number; wickets: number; wides: number; noBalls: number; economy?: number; bowlingAverage?: number; strikeRate?: number; player?: PlayerProfile & { user?: { name: string; avatar?: string } }; }

export interface BallEvent { id: string; matchId: string; inningsId: string; overNumber: number; ballNumber: number; totalBallNumber: number; strikerId?: string; nonStrikerId?: string; bowlerId?: string; deliveryType: DeliveryType; runsScored: number; isFour: boolean; isSix: boolean; isWicket: boolean; wicketType?: WicketType; wicketBatsmanId?: string; wicketFielderId?: string; extraRuns: number; wideRuns?: number; noBallRuns?: number; isFreeHit: boolean; commentary?: string; timestamp: string; }

export interface Tournament { id: string; name: string; shortName?: string; description?: string; format: TournamentFormat; oversPerInnings: number; startDate: string; endDate?: string; city?: string; status: TournamentStatus; prizePool?: number; _count?: { teams: number; matches: number }; }

export interface Ground { id: string; name: string; city: string; state?: string; country: string; pitchType: string; boundarySize?: number; capacity?: number; hasFloodlights: boolean; }

export interface Commentary { id: string; matchId: string; overNumber?: number; ballNumber?: number; text: string; type: string; isHighlight: boolean; createdAt: string; }

export interface TournamentStatistic { id: string; playerId: string; category: string; value: number; rank?: number; player?: PlayerProfile; }

export interface PointsTableRow { team: Team; matches: number; won: number; lost: number; tied: number; nr: number; points: number; nrr: number; }

export interface FallOfWicket { id: string; inningsId: string; wicketNumber: number; teamScore: number; teamOvers: number; batsmanId: string; batsmanRuns: number; }

export interface DashboardStats { totalMatches: number; totalPlayers: number; totalTeams: number; totalTournaments: number; liveMatches: number; recentResults: Match[]; }

export interface PointsTableRowAPI { teamId: string; teamName: string; shortName: string | null; logo: string | null; matches: number; won: number; lost: number; tied: number; noResult: number; points: number; nrr: number; }

export interface TournamentStatWithPlayer { id: string; tournamentId: string; playerId: string; category: string; value: number; rank?: number; player?: PlayerProfile & { user?: { name: string; avatar?: string } }; }

export interface Notification { id: string; title: string; body: string; type: string; isRead: boolean; createdAt: string; }
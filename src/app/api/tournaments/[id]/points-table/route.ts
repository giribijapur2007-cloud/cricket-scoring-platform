import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: tournamentId } = await params;

    // Verify tournament exists
    const tournament = await db.tournament.findUnique({
      where: { id: tournamentId },
      select: { id: true, name: true },
    });

    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      );
    }

    // Get all teams in this tournament
    const tournamentTeams = await db.tournamentTeam.findMany({
      where: { tournamentId },
      include: {
        team: {
          select: { id: true, name: true, shortName: true, logo: true },
        },
      },
    });

    if (tournamentTeams.length === 0) {
      return NextResponse.json({
        tournament: { id: tournament.id, name: tournament.name },
        pointsTable: [],
      });
    }

    // Get all completed matches for this tournament
    const completedMatches = await db.match.findMany({
      where: {
        tournamentId,
        status: 'COMPLETED',
        winnerId: { not: null },
      },
      include: {
        homeTeam: {
          select: { id: true },
        },
        awayTeam: {
          select: { id: true },
        },
        winner: {
          select: { id: true },
        },
      },
    });

    // Also get no-result / tied matches
    const noResultMatches = await db.match.findMany({
      where: {
        tournamentId,
        status: 'COMPLETED',
        result: { in: ['TIE', 'NO_RESULT'] },
      },
      include: {
        homeTeam: { select: { id: true } },
        awayTeam: { select: { id: true } },
      },
    });

    // Initialize points table
    const pointsMap = new Map<string, PointsTableRow>();

    for (const tt of tournamentTeams) {
      pointsMap.set(tt.team.id, {
        teamId: tt.team.id,
        teamName: tt.team.name,
        shortName: tt.team.shortName,
        logo: tt.team.logo,
        matches: 0,
        won: 0,
        lost: 0,
        tied: 0,
        noResult: 0,
        points: 0,
        nrr: 0,
      });
    }

    // Calculate from completed matches with a winner
    for (const match of completedMatches) {
      const home = pointsMap.get(match.homeTeam.id);
      const away = pointsMap.get(match.awayTeam.id);

      if (!home || !away) continue;

      home.matches += 1;
      away.matches += 1;

      if (match.winnerId === match.homeTeam.id) {
        home.won += 1;
        home.points += 2;
        away.lost += 1;
      } else if (match.winnerId === match.awayTeam.id) {
        away.won += 1;
        away.points += 2;
        home.lost += 1;
      }
    }

    // Handle tied and no-result matches
    for (const match of noResultMatches) {
      const home = pointsMap.get(match.homeTeam.id);
      const away = pointsMap.get(match.awayTeam.id);
      if (!home || !away) continue;

      // Avoid double-counting matches that were already counted in completedMatches
      if (match.result === 'TIE' && match.winnerId === null) {
        home.matches += 1;
        away.matches += 1;
        home.tied += 1;
        away.tied += 1;
        home.points += 1;
        away.points += 1;
      } else if (match.result === 'NO_RESULT') {
        home.matches += 1;
        away.matches += 1;
        home.noResult += 1;
        away.noResult += 1;
        home.points += 1;
        away.points += 1;
      }
    }

    // Calculate NRR for each team from all matches in the tournament
    const allTournamentMatches = await db.match.findMany({
      where: {
        tournamentId,
        status: { in: ['COMPLETED', 'LIVE'] },
      },
      include: {
        homeTeam: { select: { id: true } },
        awayTeam: { select: { id: true } },
      },
    });

    // Track runs scored/conceded for NRR
    const teamRunsFor = new Map<string, number>();
    const teamBallsFaced = new Map<string, number>();
    const teamRunsAgainst = new Map<string, number>();
    const teamBallsBowled = new Map<string, number>();

    for (const tt of tournamentTeams) {
      teamRunsFor.set(tt.team.id, 0);
      teamBallsFaced.set(tt.team.id, 0);
      teamRunsAgainst.set(tt.team.id, 0);
      teamBallsBowled.set(tt.team.id, 0);
    }

    // Get innings data for NRR calculation
    const allInnings = await db.innings.findMany({
      where: {
        match: {
          tournamentId,
          status: { in: ['COMPLETED', 'LIVE'] },
        },
      },
      select: {
        battingTeamId: true,
        bowlingTeamId: true,
        runs: true,
        balls: true,
      },
    });

    for (const innings of allInnings) {
      const forBatting = teamRunsFor.get(innings.battingTeamId);
      const forBowling = teamBallsFaced.get(innings.battingTeamId);

      if (forBatting !== undefined && forBowling !== undefined) {
        teamRunsFor.set(innings.battingTeamId, forBatting + innings.runs);
        teamBallsFaced.set(innings.battingTeamId, forBowling + innings.balls);
      }

      const againstBatting = teamRunsAgainst.get(innings.bowlingTeamId);
      const againstBowling = teamBallsBowled.get(innings.bowlingTeamId);

      if (againstBatting !== undefined && againstBowling !== undefined) {
        teamRunsAgainst.set(innings.bowlingTeamId, againstBatting + innings.runs);
        teamBallsBowled.set(innings.bowlingTeamId, againstBowling + innings.balls);
      }
    }

    // Compute NRR for each team
    for (const [teamId, row] of pointsMap) {
      const runsFor = teamRunsFor.get(teamId) || 0;
      const ballsFaced = teamBallsFaced.get(teamId) || 1; // avoid div by 0
      const runsAgainst = teamRunsAgainst.get(teamId) || 0;
      const ballsBowled = teamBallsBowled.get(teamId) || 1;

      const runRate = runsFor / ballsFaced * 6;
      const economyRate = runsAgainst / ballsBowled * 6;

      row.nrr = Math.round((runRate - economyRate) * 1000) / 1000;
    }

    // Sort by points (desc), then NRR (desc), then team name (asc)
    const pointsTable = Array.from(pointsMap.values()).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.nrr !== a.nrr) return b.nrr - a.nrr;
      return a.teamName.localeCompare(b.teamName);
    });

    return NextResponse.json({
      tournament: { id: tournament.id, name: tournament.name },
      pointsTable,
    });
  } catch (error) {
    console.error('Fetch points table error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
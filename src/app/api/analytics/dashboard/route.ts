import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Run all count queries in parallel for performance
    const [
      totalMatches,
      totalPlayers,
      totalTeams,
      totalTournaments,
      liveMatches,
      recentResults,
    ] = await Promise.all([
      // Total matches
      db.match.count(),

      // Total players
      db.playerProfile.count(),

      // Total teams
      db.team.count(),

      // Total tournaments
      db.tournament.count(),

      // Live matches
      db.match.count({ where: { status: 'LIVE' } }),

      // Last 5 completed matches with team info
      db.match.findMany({
        where: { status: 'COMPLETED' },
        take: 5,
        orderBy: { scheduledDate: 'desc' },
        include: {
          homeTeam: {
            select: { id: true, name: true, shortName: true, logo: true },
          },
          awayTeam: {
            select: { id: true, name: true, shortName: true, logo: true },
          },
          winner: {
            select: { id: true, name: true, shortName: true, logo: true },
          },
          tournament: {
            select: { id: true, name: true, shortName: true },
          },
        },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalMatches,
        totalPlayers,
        totalTeams,
        totalTournaments,
        liveMatches,
      },
      recentResults,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
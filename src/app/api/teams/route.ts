import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const teams = await db.team.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        shortName: true,
        logo: true,
        jerseyColor: true,
        city: true,
        country: true,
        foundedYear: true,
        description: true,
        createdAt: true,
        players: {
          select: { id: true },
          where: { leftAt: null },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Add player count to each team
    const teamsWithCount = teams.map((team) => ({
      ...team,
      playerCount: team.players.length,
      players: undefined,
    }));

    return NextResponse.json({ teams: teamsWithCount });
  } catch (error) {
    console.error('Fetch teams error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
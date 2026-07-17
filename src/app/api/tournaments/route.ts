import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const tournaments = await db.tournament.findMany({
      include: {
        _count: {
          select: { teams: true },
        },
        owner: {
          select: { id: true, name: true, avatar: true },
        },
        ground: {
          select: { id: true, name: true, city: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    // Shape the response to include teamCount
    const tournamentList = tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      shortName: t.shortName,
      logo: t.logo,
      description: t.description,
      format: t.format,
      sport: t.sport,
      ballType: t.ballType,
      oversPerInnings: t.oversPerInnings,
      maxOversPerBowler: t.maxOversPerBowler,
      teamSize: t.teamSize,
      startDate: t.startDate,
      endDate: t.endDate,
      city: t.city,
      country: t.country,
      status: t.status,
      prizePool: t.prizePool,
      isPublished: t.isPublished,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      teamCount: t._count.teams,
      owner: t.owner,
      ground: t.ground,
    }));

    return NextResponse.json({ tournaments: tournamentList });
  } catch (error) {
    console.error('Fetch tournaments error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
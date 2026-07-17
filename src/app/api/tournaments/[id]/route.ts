import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const tournament = await db.tournament.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, avatar: true },
        },
        ground: {
          select: { id: true, name: true, city: true, state: true, country: true },
        },
        groups: {
          include: {
            teams: {
              include: {
                team: {
                  select: { id: true, name: true, shortName: true, logo: true },
                },
              },
              orderBy: { seed: 'asc' },
            },
          },
          orderBy: { name: 'asc' },
        },
        teams: {
          include: {
            team: {
              select: { id: true, name: true, shortName: true, logo: true, city: true },
            },
            group: {
              select: { id: true, name: true },
            },
          },
          orderBy: { seed: 'asc' },
        },
        matches: {
          include: {
            homeTeam: {
              select: { id: true, name: true, shortName: true, logo: true },
            },
            awayTeam: {
              select: { id: true, name: true, shortName: true, logo: true },
            },
            winner: {
              select: { id: true, name: true, shortName: true },
            },
            group: {
              select: { id: true, name: true },
            },
          },
          orderBy: [{ scheduledDate: 'asc' }, { matchNumber: 'asc' }],
        },
        statistics: {
          include: {
            player: {
              include: {
                user: {
                  select: { name: true, avatar: true },
                },
              },
            },
          },
          orderBy: [{ category: 'asc' }, { value: 'desc' }],
        },
        awards: {
          include: {
            player: {
              include: {
                user: {
                  select: { name: true, avatar: true },
                },
              },
            },
          },
        },
        _count: {
          select: {
            teams: true,
            matches: true,
            groups: true,
            awards: true,
          },
        },
      },
    });

    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ tournament });
  } catch (error) {
    console.error('Fetch tournament error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
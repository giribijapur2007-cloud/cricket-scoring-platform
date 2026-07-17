import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const match = await db.match.findUnique({
      where: { id },
      include: {
        homeTeam: {
          select: { id: true, name: true, shortName: true, logo: true, jerseyColor: true },
        },
        awayTeam: {
          select: { id: true, name: true, shortName: true, logo: true, jerseyColor: true },
        },
        ground: {
          select: { id: true, name: true, city: true, state: true, country: true, capacity: true, hasFloodlights: true },
        },
        tournament: {
          select: { id: true, name: true, shortName: true, logo: true, format: true },
        },
        winner: {
          select: { id: true, name: true, shortName: true, logo: true },
        },
        tossWinner: {
          select: { id: true, name: true, shortName: true },
        },
        innings: {
          include: {
            battingTeam: {
              select: { id: true, name: true, shortName: true, logo: true },
            },
            bowlingTeam: {
              select: { id: true, name: true, shortName: true, logo: true },
            },
            batting: {
              include: {
                player: {
                  include: {
                    user: {
                      select: { name: true, avatar: true },
                    },
                  },
                },
              },
              orderBy: { battingOrder: 'asc' },
            },
            bowling: {
              include: {
                player: {
                  include: {
                    user: {
                      select: { name: true, avatar: true },
                    },
                  },
                },
              },
              orderBy: { bowlingOrder: 'asc' },
            },
            ballByBall: {
              include: {
                scorer: {
                  select: { id: true, name: true },
                },
              },
              orderBy: [{ overNumber: 'asc' }, { ballNumber: 'asc' }],
            },
          },
          orderBy: { inningsNumber: 'asc' },
        },
        ballByBall: {
          orderBy: [{ overNumber: 'asc' }, { ballNumber: 'asc' }],
        },
        commentary: {
          orderBy: { createdAt: 'desc' },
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
      },
    });

    if (!match) {
      return NextResponse.json(
        { error: 'Match not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ match });
  } catch (error) {
    console.error('Fetch match error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
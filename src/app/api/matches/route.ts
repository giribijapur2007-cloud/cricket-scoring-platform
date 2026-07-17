import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

type MatchStatus = 'LIVE' | 'SCHEDULED' | 'COMPLETED';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status')?.toUpperCase();

    // Validate status param if provided
    const validStatuses: MatchStatus[] = ['LIVE', 'SCHEDULED', 'COMPLETED'];
    if (status && !validStatuses.includes(status as MatchStatus)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const matches = await db.match.findMany({
      where: status ? { status: status as MatchStatus } : undefined,
      include: {
        homeTeam: {
          select: { id: true, name: true, shortName: true, logo: true, jerseyColor: true },
        },
        awayTeam: {
          select: { id: true, name: true, shortName: true, logo: true, jerseyColor: true },
        },
        ground: {
          select: { id: true, name: true, city: true, state: true, country: true },
        },
        tournament: {
          select: { id: true, name: true, shortName: true, logo: true },
        },
      },
      orderBy: { scheduledDate: 'asc' },
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error('Fetch matches error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

interface CreateMatchBody {
  homeTeamId: string;
  awayTeamId: string;
  scheduledDate: string;
  scheduledTime?: string;
  oversPerInnings?: number;
  maxOversPerBowler?: number;
  groundId?: string;
  tournamentId?: string;
  groupId?: string;
  round?: string;
  matchNumber?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateMatchBody = await request.json();

    // Validate required fields
    if (!body.homeTeamId || !body.awayTeamId || !body.scheduledDate) {
      return NextResponse.json(
        { error: 'homeTeamId, awayTeamId, and scheduledDate are required' },
        { status: 400 }
      );
    }

    // Validate teams are different
    if (body.homeTeamId === body.awayTeamId) {
      return NextResponse.json(
        { error: 'Home and away teams must be different' },
        { status: 400 }
      );
    }

    // Validate date
    const scheduledDate = new Date(body.scheduledDate);
    if (isNaN(scheduledDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid scheduledDate format' },
        { status: 400 }
      );
    }

    // Verify teams exist
    const [homeTeam, awayTeam] = await Promise.all([
      db.team.findUnique({ where: { id: body.homeTeamId } }),
      db.team.findUnique({ where: { id: body.awayTeamId } }),
    ]);

    if (!homeTeam) {
      return NextResponse.json(
        { error: 'Home team not found' },
        { status: 404 }
      );
    }

    if (!awayTeam) {
      return NextResponse.json(
        { error: 'Away team not found' },
        { status: 404 }
      );
    }

    // Verify ground exists if provided
    if (body.groundId) {
      const ground = await db.ground.findUnique({ where: { id: body.groundId } });
      if (!ground) {
        return NextResponse.json(
          { error: 'Ground not found' },
          { status: 404 }
        );
      }
    }

    // Create the match
    const match = await db.match.create({
      data: {
        homeTeamId: body.homeTeamId,
        awayTeamId: body.awayTeamId,
        scheduledDate,
        scheduledTime: body.scheduledTime ? new Date(body.scheduledTime) : null,
        oversPerInnings: body.oversPerInnings || 20,
        maxOversPerBowler: body.maxOversPerBowler,
        groundId: body.groundId,
        tournamentId: body.tournamentId,
        groupId: body.groupId,
        round: body.round,
        matchNumber: body.matchNumber,
        status: 'SCHEDULED',
      },
      include: {
        homeTeam: {
          select: { id: true, name: true, shortName: true, logo: true },
        },
        awayTeam: {
          select: { id: true, name: true, shortName: true, logo: true },
        },
        ground: {
          select: { id: true, name: true, city: true },
        },
        tournament: {
          select: { id: true, name: true, shortName: true },
        },
      },
    });

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    console.error('Create match error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
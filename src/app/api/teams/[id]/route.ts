import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const team = await db.team.findUnique({
      where: { id },
      include: {
        owners: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
        captains: {
          where: { isVice: false },
          take: 1,
          orderBy: { assignedAt: 'desc' },
          include: {
            user: {
              select: { id: true, name: true, email: true, avatar: true },
            },
          },
        },
        players: {
          where: { leftAt: null },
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
      },
    });

    if (!team) {
      return NextResponse.json(
        { error: 'Team not found' },
        { status: 404 }
      );
    }

    // Shape the response
    const response = {
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      logo: team.logo,
      jerseyColor: team.jerseyColor,
      city: team.city,
      country: team.country,
      foundedYear: team.foundedYear,
      description: team.description,
      isActive: team.isActive,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
      owner: team.owners[0]?.user || null,
      captain: team.captains[0]?.user || null,
      players: team.players.map((tp) => ({
        id: tp.id,
        battingOrder: tp.battingOrder,
        bowlingOrder: tp.bowlingOrder,
        role: tp.role,
        jerseyNumber: tp.jerseyNumber,
        joinedAt: tp.joinedAt,
        profile: {
          id: tp.player.id,
          firstName: tp.player.firstName,
          lastName: tp.player.lastName,
          photo: tp.player.photo,
          primaryRole: tp.player.primaryRole,
          battingStyle: tp.player.battingStyle,
          bowlingStyle: tp.player.bowlingStyle,
          battingHand: tp.player.battingHand,
          user: tp.player.user,
        },
      })),
    };

    return NextResponse.json({ team: response });
  } catch (error) {
    console.error('Fetch team error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
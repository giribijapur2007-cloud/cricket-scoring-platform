import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const player = await db.playerProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true, phone: true },
        },
        teams: {
          where: { leftAt: null },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shortName: true,
                logo: true,
                jerseyColor: true,
              },
            },
          },
        },
      },
    });

    if (!player) {
      return NextResponse.json(
        { error: 'Player profile not found' },
        { status: 404 }
      );
    }

    // Shape the response
    const response = {
      id: player.id,
      firstName: player.firstName,
      lastName: player.lastName,
      dateOfBirth: player.dateOfBirth,
      gender: player.gender,
      photo: player.photo,
      battingStyle: player.battingStyle,
      bowlingStyle: player.bowlingStyle,
      bowlingArm: player.bowlingArm,
      primaryRole: player.primaryRole,
      battingHand: player.battingHand,
      height: player.height,
      weight: player.weight,
      bio: player.bio,
      rank: player.rank,
      followersCount: player.followersCount,
      followingCount: player.followingCount,
      isActive: player.isActive,
      createdAt: player.createdAt,
      updatedAt: player.updatedAt,
      user: player.user,
      teams: player.teams.map((tp) => ({
        id: tp.id,
        battingOrder: tp.battingOrder,
        bowlingOrder: tp.bowlingOrder,
        role: tp.role,
        jerseyNumber: tp.jerseyNumber,
        joinedAt: tp.joinedAt,
        team: tp.team,
      })),
    };

    return NextResponse.json({ player: response });
  } catch (error) {
    console.error('Fetch player error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

type PlayerRole = 'BATSMAN' | 'BOWLER' | 'ALLROUNDER' | 'WICKETKEEPER';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role')?.toUpperCase();

    // Validate role param if provided
    const validRoles: PlayerRole[] = ['BATSMAN', 'BOWLER', 'ALLROUNDER', 'WICKETKEEPER'];
    if (role && !validRoles.includes(role as PlayerRole)) {
      return NextResponse.json(
        { error: `Invalid role. Must be one of: ${validRoles.join(', ')}` },
        { status: 400 }
      );
    }

    const players = await db.playerProfile.findMany({
      where: {
        isActive: true,
        ...(role ? { primaryRole: role as PlayerRole } : {}),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });

    return NextResponse.json({ players });
  } catch (error) {
    console.error('Fetch players error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
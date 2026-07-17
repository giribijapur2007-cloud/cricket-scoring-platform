import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface ScoreBallBody {
  inningsId: string;
  runsScored?: number;
  isFour?: boolean;
  isSix?: boolean;
  isWicket?: boolean;
  wicketType?: string;
  deliveryType?: string;
  strikerId?: string;
  nonStrikerId?: string;
  bowlerId?: string;
  overNumber: number;
  ballNumber: number;
  extraRuns?: number;
  wideRuns?: number;
  noBallRuns?: number;
  isFreeHit?: boolean;
  commentary?: string;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: matchId } = await params;
    const body: ScoreBallBody = await request.json();

    // Validate required fields
    if (!body.inningsId || body.overNumber === undefined || body.ballNumber === undefined) {
      return NextResponse.json(
        { error: 'inningsId, overNumber, and ballNumber are required' },
        { status: 400 }
      );
    }

    // Validate innings belongs to this match
    const innings = await db.innings.findFirst({
      where: {
        id: body.inningsId,
        matchId,
      },
    });

    if (!innings) {
      return NextResponse.json(
        { error: 'Innings not found for this match' },
        { status: 404 }
      );
    }

    if (innings.isCompleted) {
      return NextResponse.json(
        { error: 'This innings has already been completed' },
        { status: 400 }
      );
    }

    // Validate over and ball numbers
    if (body.overNumber < 1 || body.ballNumber < 1) {
      return NextResponse.json(
        { error: 'overNumber and ballNumber must be positive integers' },
        { status: 400 }
      );
    }

    const runsScored = body.runsScored || 0;
    const extraRuns = body.extraRuns || 0;
    const wideRuns = body.wideRuns || 0;
    const noBallRuns = body.noBallRuns || 0;
    const totalExtra = extraRuns + wideRuns + noBallRuns;
    const totalRuns = runsScored + totalExtra;

    // Calculate total ball number for sorting
    const totalBallNumber = (body.overNumber - 1) * 6 + body.ballNumber;

    // Determine if it's a legal delivery (counts toward overs)
    const isLegalDelivery = !body.wideRuns && !body.noBallRuns;
    const newBalls = isLegalDelivery ? innings.balls + 1 : innings.balls;
    const newOvers = Math.floor(newBalls / 6) + (newBalls % 6) / 10;

    // Create BallByBall record
    const ball = await db.ballByBall.create({
      data: {
        matchId,
        inningsId: body.inningsId,
        overNumber: body.overNumber,
        ballNumber: body.ballNumber,
        totalBallNumber,
        strikerId: body.strikerId,
        nonStrikerId: body.nonStrikerId,
        bowlerId: body.bowlerId,
        deliveryType: body.deliveryType || 'NORMAL',
        runsScored,
        isFour: body.isFour || false,
        isSix: body.isSix || false,
        isWicket: body.isWicket || false,
        wicketType: body.wicketType,
        extraRuns: totalExtra,
        wideRuns,
        noBallRuns,
        isFreeHit: body.isFreeHit || false,
        commentary: body.commentary,
      },
    });

    // Update Innings
    const newRuns = innings.runs + totalRuns;
    const newWickets = innings.wickets + (body.isWicket ? 1 : 0);
    const newWides = innings.wides + wideRuns;
    const newNoBalls = innings.noBalls + noBallRuns;
    const newExtras = newWides + newNoBalls + innings.byes + innings.legByes + innings.penaltyRuns;

    await db.innings.update({
      where: { id: body.inningsId },
      data: {
        runs: newRuns,
        wickets: newWickets,
        balls: newBalls,
        overs: newOvers,
        extras: newExtras,
        wides: newWides,
        noBalls: newNoBalls,
      },
    });

    // Create Commentary entry if commentary text provided
    let commentaryEntry = null;
    if (body.commentary) {
      commentaryEntry = await db.commentary.create({
        data: {
          matchId,
          inningsId: body.inningsId,
          ballId: ball.id,
          overNumber: body.overNumber,
          ballNumber: body.ballNumber,
          text: body.commentary,
          type: 'AUTO',
          isHighlight: body.isFour || body.isSix || body.isWicket,
        },
      });
    } else {
      // Auto-generate commentary
      let autoText = '';
      if (body.isWicket) {
        autoText = `WICKET! ${body.wicketType || ''}. ${runsScored > 0 ? `${runsScored} run(s) scored.` : ''}`;
      } else if (body.isSix) {
        autoText = `SIX! Massive hit! ${runsScored} runs.`;
      } else if (body.isFour) {
        autoText = `FOUR! Beautiful shot. ${runsScored} runs.`;
      } else if (wideRuns > 0) {
        autoText = `Wide ball. ${totalRuns} run(s) from the delivery.`;
      } else if (noBallRuns > 0) {
        autoText = `No ball! ${totalRuns} run(s) from the delivery.`;
      } else if (runsScored === 0) {
        autoText = 'Dot ball. No run scored.';
      } else {
        autoText = `${runsScored} run(s). Good running between the wickets.`;
      }

      commentaryEntry = await db.commentary.create({
        data: {
          matchId,
          inningsId: body.inningsId,
          ballId: ball.id,
          overNumber: body.overNumber,
          ballNumber: body.ballNumber,
          text: autoText,
          type: 'AUTO',
          isHighlight: body.isFour || body.isSix || body.isWicket,
        },
      });
    }

    // Update match-level scores if needed
    const updatedInnings = await db.innings.findUnique({
      where: { id: body.inningsId },
      select: { battingTeamId: true, runs: true, wickets: true, overs: true },
    });

    if (updatedInnings) {
      const isHomeInnings = updatedInnings.battingTeamId === innings.battingTeamId;
      // We need the actual homeTeamId from the match
      const match = await db.match.findUnique({
        where: { id: matchId },
        select: { homeTeamId: true, awayTeamId: true, status: true },
      });

      if (match) {
        const isHomeBatting = updatedInnings.battingTeamId === match.homeTeamId;
        await db.match.update({
          where: { id: matchId },
          data: isHomeBatting
            ? { homeScore: updatedInnings.runs, homeWickets: updatedInnings.wickets, homeOvers: updatedInnings.overs }
            : { awayScore: updatedInnings.runs, awayWickets: updatedInnings.wickets, awayOvers: updatedInnings.overs },
        });

        // Auto-update match status to LIVE if still SCHEDULED
        if (match.status === 'SCHEDULED') {
          await db.match.update({
            where: { id: matchId },
            data: { status: 'LIVE' },
          });
        }
      }
    }

    return NextResponse.json(
      {
        ball,
        commentary: commentaryEntry,
        innings: {
          runs: newRuns,
          wickets: newWickets,
          overs: newOvers,
          balls: newBalls,
          extras: newExtras,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Score ball error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
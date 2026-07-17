import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await db.commentary.deleteMany();
  await db.ballByBall.deleteMany();
  await db.battingInnings.deleteMany();
  await db.bowlingInnings.deleteMany();
  await db.partnership.deleteMany();
  await db.fallOfWicket.deleteMany();
  await db.innings.deleteMany();
  await db.award.deleteMany();
  await db.tournamentStatistic.deleteMany();
  await db.match.deleteMany();
  await db.tournamentTeam.deleteMany();
  await db.tournamentGroup.deleteMany();
  await db.tournament.deleteMany();
  await db.teamPlayer.deleteMany();
  await db.teamCaptain.deleteMany();
  await db.teamOwner.deleteMany();
  await db.playerProfile.deleteMany();
  await db.notification.deleteMany();
  await db.subscription.deleteMany();
  await db.auditLog.deleteMany();
  await db.like.deleteMany();
  await db.comment.deleteMany();
  await db.socialFollow.deleteMany();
  await db.userAchievement.deleteMany();
  await db.session.deleteMany();
  await db.oTPVerification.deleteMany();
  await db.groundBooking.deleteMany();
  await db.team.deleteMany();
  await db.ground.deleteMany();
  await db.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);
  const users = await Promise.all([
    db.user.create({ data: { email: 'admin@cricboard.com', password: hashedPassword, name: 'Admin User', role: 'ADMIN', isVerified: true, avatar: null } }),
    db.user.create({ data: { email: 'captain@cricboard.com', password: hashedPassword, name: 'Rahul Sharma', role: 'CAPTAIN', isVerified: true, phone: '+919876543210' } }),
    db.user.create({ data: { email: 'scorer@cricboard.com', password: hashedPassword, name: 'Amit Kumar', role: 'SCORER', isVerified: true, phone: '+919876543211' } }),
    db.user.create({ data: { email: 'organizer@cricboard.com', password: hashedPassword, name: 'Priya Patel', role: 'TOURNAMENT_ORGANIZER', isVerified: true } }),
    db.user.create({ data: { email: 'viewer@cricboard.com', password: hashedPassword, name: 'Guest User', role: 'VIEWER', isVerified: true } }),
  ]);

  // Create player profiles
  const playerData = [
    { userId: users[1].id, firstName: 'Rahul', lastName: 'Sharma', battingStyle: 'RIGHT_HAND', bowlingStyle: 'FAST', bowlingArm: 'RIGHT', primaryRole: 'ALLROUNDER', battingHand: 'RIGHT' },
    { userId: 'p2', firstName: 'Virat', lastName: 'Kohli', battingStyle: 'RIGHT_HAND', primaryRole: 'BATSMAN', battingHand: 'RIGHT', rank: 1 },
    { userId: 'p3', firstName: 'Rohit', lastName: 'Sharma', battingStyle: 'RIGHT_HAND', bowlingStyle: 'OFF_SPIN', bowlingArm: 'RIGHT', primaryRole: 'BATSMAN', battingHand: 'RIGHT', rank: 2 },
    { userId: 'p4', firstName: 'Jasprit', lastName: 'Bumrah', battingStyle: 'RIGHT_HAND', bowlingStyle: 'FAST', bowlingArm: 'RIGHT', primaryRole: 'BOWLER', battingHand: 'RIGHT', rank: 3 },
    { userId: 'p5', firstName: 'Ravindra', lastName: 'Jadeja', battingStyle: 'LEFT_HAND', bowlingStyle: 'SPIN', bowlingArm: 'LEFT', primaryRole: 'ALLROUNDER', battingHand: 'LEFT', rank: 4 },
    { userId: 'p6', firstName: 'MS', lastName: 'Dhoni', battingStyle: 'RIGHT_HAND', primaryRole: 'WICKETKEEPER', battingHand: 'RIGHT', rank: 5 },
    { userId: 'p7', firstName: 'Hardik', lastName: 'Pandya', battingStyle: 'RIGHT_HAND', bowlingStyle: 'FAST', bowlingArm: 'RIGHT', primaryRole: 'ALLROUNDER', battingHand: 'RIGHT', rank: 6 },
    { userId: 'p8', firstName: 'Kuldeep', lastName: 'Yadav', battingStyle: 'LEFT_HAND', bowlingStyle: 'LEG_SPIN', bowlingArm: 'LEFT', primaryRole: 'BOWLER', battingHand: 'LEFT', rank: 7 },
    { userId: 'p9', firstName: 'Shubman', lastName: 'Gill', battingStyle: 'RIGHT_HAND', primaryRole: 'BATSMAN', battingHand: 'RIGHT', rank: 8 },
    { userId: 'p10', firstName: 'Mohammed', lastName: 'Siraj', battingStyle: 'RIGHT_HAND', bowlingStyle: 'FAST', bowlingArm: 'RIGHT', primaryRole: 'BOWLER', battingHand: 'RIGHT', rank: 9 },
    { userId: 'p11', firstName: 'KL', lastName: 'Rahul', battingStyle: 'RIGHT_HAND', primaryRole: 'WICKETKEEPER', battingHand: 'RIGHT', rank: 10 },
    { userId: 'p12', firstName: 'Rishabh', lastName: 'Pant', battingStyle: 'LEFT_HAND', primaryRole: 'WICKETKEEPER', battingHand: 'LEFT', rank: 11 },
    { userId: 'p13', firstName: 'Yuzvendra', lastName: 'Chahal', battingStyle: 'RIGHT_HAND', bowlingStyle: 'LEG_SPIN', bowlingArm: 'RIGHT', primaryRole: 'BOWLER', battingHand: 'RIGHT', rank: 12 },
    { userId: 'p14', firstName: 'Suryakumar', lastName: 'Yadav', battingStyle: 'RIGHT_HAND', primaryRole: 'BATSMAN', battingHand: 'RIGHT', rank: 13 },
    { userId: 'p15', firstName: 'Bhuvneshwar', lastName: 'Kumar', battingStyle: 'RIGHT_HAND', bowlingStyle: 'MEDIUM', bowlingArm: 'RIGHT', primaryRole: 'BOWLER', battingHand: 'RIGHT', rank: 14 },
  ];

  // Create user entries for players without real accounts
  for (let i = 1; i < playerData.length; i++) {
    const pd = playerData[i];
    await db.user.create({
      data: {
        id: pd.userId,
        email: `${pd.firstName.toLowerCase()}.${pd.lastName.toLowerCase()}@cricboard.com`,
        password: hashedPassword,
        name: `${pd.firstName} ${pd.lastName}`,
        role: 'PLAYER',
        isVerified: true,
      },
    });
  }

  const players = await Promise.all(
    playerData.map((p) =>
      db.playerProfile.create({
        data: {
          userId: p.userId,
          firstName: p.firstName,
          lastName: p.lastName,
          battingStyle: p.battingStyle,
          bowlingStyle: p.bowlingStyle || null,
          bowlingArm: p.bowlingArm || null,
          primaryRole: p.primaryRole,
          battingHand: p.battingHand,
          rank: p.rank || null,
          followersCount: Math.floor(Math.random() * 5000) + 100,
          followingCount: Math.floor(Math.random() * 200) + 10,
        },
      })
    )
  );

  // Create grounds
  const grounds = await Promise.all([
    db.ground.create({ data: { name: 'Eden Gardens', city: 'Kolkata', state: 'West Bengal', country: 'India', latitude: 22.5645, longitude: 88.3434, pitchType: 'TURF', boundarySize: 70, capacity: 66000, hasFloodlights: true, amenities: '{"parking":true,"wifi":true,"food":true}' } }),
    db.ground.create({ data: { name: 'Wankhede Stadium', city: 'Mumbai', state: 'Maharashtra', country: 'India', latitude: 19.0153, longitude: 72.8501, pitchType: 'TURF', boundarySize: 65, capacity: 33000, hasFloodlights: true, amenities: '{"parking":true,"wifi":true}' } }),
    db.ground.create({ data: { name: 'M. Chinnaswamy Stadium', city: 'Bengaluru', state: 'Karnataka', country: 'India', latitude: 12.9784, longitude: 77.6408, pitchType: 'TURF', boundarySize: 60, capacity: 40000, hasFloodlights: true } }),
    db.ground.create({ data: { name: 'Feroz Shah Kotla', city: 'New Delhi', state: 'Delhi', country: 'India', pitchType: 'TURF', boundarySize: 68, capacity: 41000, hasFloodlights: true } }),
    db.ground.create({ data: { name: 'Rajiv Gandhi Stadium', city: 'Hyderabad', state: 'Telangana', country: 'India', pitchType: 'TURF', boundarySize: 72, capacity: 55000, hasFloodlights: true } }),
  ]);

  // Create teams
  const teams = await Promise.all([
    db.team.create({ data: { name: 'Mumbai Titans', shortName: 'MT', jerseyColor: '#059669', city: 'Mumbai', country: 'India', description: 'Defending champions with a strong batting lineup', foundedYear: 2018 } }),
    db.team.create({ data: { name: 'Delhi Warriors', shortName: 'DW', jerseyColor: '#DC2626', city: 'New Delhi', country: 'India', description: 'Aggressive bowling attack', foundedYear: 2018 } }),
    db.team.create({ data: { name: 'Bangalore Royals', shortName: 'BR', jerseyColor: '#D97706', city: 'Bengaluru', country: 'India', description: 'Power-packed allrounders', foundedYear: 2019 } }),
    db.team.create({ data: { name: 'Kolkata Knights', shortName: 'KK', jerseyColor: '#7C3AED', city: 'Kolkata', country: 'India', description: 'Spin kings with explosive batting', foundedYear: 2019 } }),
    db.team.create({ data: { name: 'Hyderabad Strikers', shortName: 'HS', jerseyColor: '#EA580C', city: 'Hyderabad', country: 'India', description: 'Young and dynamic squad', foundedYear: 2020 } }),
    db.team.create({ data: { name: 'Chennai Superstars', shortName: 'CS', jerseyColor: '#EAB308', city: 'Chennai', country: 'India', description: 'Experienced and strategic', foundedYear: 2018 } }),
  ]);

  // Assign players to teams
  const teamPlayerMap: [number, number[], string?][] = [
    [0, [0, 1, 5, 7, 8, 13]],
    [1, [3, 9, 10, 14, 11, 6]],
    [2, [4, 8, 12, 13, 6, 2]],
    [3, [1, 2, 4, 7, 12, 14]],
    [4, [5, 9, 10, 11, 3, 0]],
    [5, [2, 6, 8, 13, 14, 1]],
  ];

  for (const [teamIdx, playerIdxs] of teamPlayerMap) {
    await Promise.all(
      playerIdxs.map((pIdx, i) =>
        db.teamPlayer.create({
          data: {
            teamId: teams[teamIdx].id,
            playerId: players[pIdx].id,
            battingOrder: i + 1,
            bowlingOrder: i < 6 ? i + 1 : null,
            role: players[pIdx].primaryRole === 'WICKETKEEPER' ? 'WICKETKEEPER' : players[pIdx].primaryRole === 'ALLROUNDER' ? 'ALLROUNDER' : 'PLAYER',
            jerseyNumber: i + 1,
          },
        })
      )
    );

    // Set captain
    await db.teamCaptain.create({
      data: { userId: users[1].id, teamId: teams[teamIdx].id, isVice: teamIdx !== 0, season: '2025' },
    });
  }

  // Create team owners
  await db.teamOwner.create({ data: { userId: users[1].id, teamId: teams[0].id, role: 'OWNER' } });
  await db.teamOwner.create({ data: { userId: users[3].id, teamId: teams[2].id, role: 'MANAGER' } });

  // Create tournament
  const tournament = await db.tournament.create({
    data: {
      name: 'CricBoard Premier League 2025',
      shortName: 'CPL 2025',
      description: 'The biggest cricket tournament of the season featuring top teams from across India',
      format: 'LEAGUE',
      sport: 'CRICKET',
      ballType: 'LEATHER',
      oversPerInnings: 20,
      maxOversPerBowler: 4,
      teamSize: 11,
      startDate: new Date('2025-03-01'),
      endDate: new Date('2025-04-15'),
      city: 'Mumbai',
      country: 'India',
      groundId: grounds[1].id,
      status: 'LIVE',
      ownerId: users[3].id,
      prizePool: 5000000,
      rules: '{"powerplay1": "1-6", "powerplay2": "7-14", "freeHit": true, "drs": false}',
      isPublished: true,
    },
  });

  // Create tournament groups
  const groupA = await db.tournamentGroup.create({ data: { tournamentId: tournament.id, name: 'A', description: 'Group A' } });
  const groupB = await db.tournamentGroup.create({ data: { tournamentId: tournament.id, name: 'B', description: 'Group B' } });

  // Add teams to tournament
  for (let i = 0; i < 4; i++) {
    await db.tournamentTeam.create({
      data: { tournamentId: tournament.id, teamId: teams[i].id, groupId: groupA.id, seed: i + 1, status: 'CONFIRMED' },
    });
  }
  for (let i = 4; i < 6; i++) {
    await db.tournamentTeam.create({
      data: { tournamentId: tournament.id, teamId: teams[i].id, groupId: groupB.id, seed: i - 3, status: 'CONFIRMED' },
    });
  }

  // Create matches
  const matchData = [
    { home: 0, away: 1, date: '2025-03-01', round: 'GROUP', num: 1, ground: 1, status: 'COMPLETED', homeScore: 178, homeWickets: 6, homeOvers: 20, awayScore: 165, awayWickets: 8, awayOvers: 19.3, result: 'HOME_WIN', winner: 0, motm: 'p2' },
    { home: 2, away: 3, date: '2025-03-02', round: 'GROUP', num: 2, ground: 2, status: 'COMPLETED', homeScore: 195, homeWickets: 4, homeOvers: 20, awayScore: 180, awayWickets: 9, awayOvers: 20, result: 'HOME_WIN', winner: 2, motm: 'p5' },
    { home: 4, away: 5, date: '2025-03-03', round: 'GROUP', num: 3, ground: 3, status: 'COMPLETED', homeScore: 142, homeWickets: 10, homeOvers: 18.5, awayScore: 143, awayWickets: 3, awayOvers: 16.2, result: 'AWAY_WIN', winner: 5, motm: 'p3' },
    { home: 0, away: 2, date: '2025-03-05', round: 'GROUP', num: 4, ground: 1, status: 'COMPLETED', homeScore: 210, homeWickets: 3, homeOvers: 20, awayScore: 198, awayWickets: 7, awayOvers: 20, result: 'HOME_WIN', winner: 0, motm: 'p1' },
    { home: 1, away: 3, date: '2025-03-07', round: 'GROUP', num: 5, ground: 0, status: 'COMPLETED', homeScore: 156, homeWickets: 10, homeOvers: 19.4, awayScore: 160, awayWickets: 4, awayOvers: 17.5, result: 'AWAY_WIN', winner: 3, motm: 'p4' },
    { home: 0, away: 3, date: '2025-07-17', round: 'GROUP', num: 6, ground: 1, status: 'LIVE', homeScore: 87, homeWickets: 2, homeOvers: 10.2 },
    { home: 1, away: 2, date: '2025-07-20', round: 'GROUP', num: 7, ground: 0, status: 'SCHEDULED' },
    { home: 4, away: 0, date: '2025-07-25', round: 'SEMI_FINAL', num: 8, ground: 2, status: 'SCHEDULED' },
  ];

  const matches = await Promise.all(
    matchData.map((m) =>
      db.match.create({
        data: {
          tournamentId: tournament.id,
          groupId: m.home < 4 ? groupA.id : groupB.id,
          round: m.round,
          matchNumber: m.num,
          homeTeamId: teams[m.home].id,
          awayTeamId: teams[m.away].id,
          groundId: grounds[m.ground].id,
          scheduledDate: new Date(m.date),
          scheduledTime: new Date(`${m.date}T14:30:00`),
          oversPerInnings: 20,
          maxOversPerBowler: 4,
          ballType: 'LEATHER',
          status: m.status,
          result: m.result || null,
          resultDescription: m.result === 'HOME_WIN' ? `${teams[m.home].name} won by ${(m.homeScore! - m.awayScore!)} runs` : m.result === 'AWAY_WIN' ? `${teams[m.away].name} won by ${10 - m.awayWickets!} wickets` : null,
          winnerId: m.winner !== undefined ? teams[m.winner].id : null,
          manOfTheMatch: m.motm || null,
          homeScore: m.homeScore || 0,
          homeWickets: m.homeWickets || 0,
          homeOvers: m.homeOvers || 0,
          awayScore: m.awayScore || 0,
          awayWickets: m.awayWickets || 0,
          awayOvers: m.awayOvers || 0,
          tossWinnerId: teams[m.home].id,
          tossDecision: 'BAT',
        },
      })
    )
  );

  // Create innings for completed matches
  for (const m of matches.filter((match) => match.status === 'COMPLETED')) {
    await db.innings.create({
      data: {
        matchId: m.id,
        battingTeamId: m.homeTeamId,
        bowlingTeamId: m.awayTeamId,
        inningsNumber: 1,
        runs: m.homeScore,
        wickets: m.homeWickets,
        overs: m.homeOvers,
        balls: Math.floor(m.homeOvers) * 6 + Math.round((m.homeOvers % 1) * 10),
        isCompleted: true,
      },
    });
    await db.innings.create({
      data: {
        matchId: m.id,
        battingTeamId: m.awayTeamId,
        bowlingTeamId: m.homeTeamId,
        inningsNumber: 2,
        runs: m.awayScore,
        wickets: m.awayWickets,
        overs: m.awayOvers,
        balls: Math.floor(m.awayOvers) * 6 + Math.round((m.awayOvers % 1) * 10),
        target: m.homeScore + 1,
        isCompleted: true,
      },
    });
  }

  // Create innings for live match
  const liveMatch = matches.find((m) => m.status === 'LIVE')!;
  const liveInnings = await db.innings.create({
    data: {
      matchId: liveMatch.id,
      battingTeamId: liveMatch.homeTeamId,
      bowlingTeamId: liveMatch.awayTeamId,
      inningsNumber: 1,
      runs: 87,
      wickets: 2,
      overs: 10.2,
      balls: 62,
      wides: 3,
      noBalls: 1,
      byes: 2,
      isCompleted: false,
    },
  });

  // Create batting innings for live match
  await db.battingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[1].id, teamId: liveMatch.homeTeamId, battingOrder: 1, runs: 45, balls: 32, fours: 6, sixes: 2, isOut: false, strikeRate: 140.63 },
  });
  await db.battingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[0].id, teamId: liveMatch.homeTeamId, battingOrder: 2, runs: 38, balls: 28, fours: 5, sixes: 1, isOut: true, dismissalType: 'CAUGHT', dismissalBowlerId: players[3].id, dismissalFielderId: players[10].id, strikeRate: 135.71 },
  });
  await db.battingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[2].id, teamId: liveMatch.homeTeamId, battingOrder: 3, runs: 4, balls: 2, fours: 1, sixes: 0, isOut: false, strikeRate: 200 },
  });

  // Create bowling innings for live match
  await db.bowlingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[3].id, teamId: liveMatch.awayTeamId, overs: 3, balls: 18, maidens: 0, runs: 24, wickets: 1, wides: 1, noBalls: 0, economy: 8.0, bowlingAverage: 24, strikeRate: 18 },
  });
  await db.bowlingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[14].id, teamId: liveMatch.awayTeamId, overs: 2.2, balls: 14, maidens: 0, runs: 18, wickets: 1, wides: 0, noBalls: 0, economy: 7.71, bowlingAverage: 18, strikeRate: 14 },
  });
  await db.bowlingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[9].id, teamId: liveMatch.awayTeamId, overs: 2, balls: 12, maidens: 0, runs: 22, wickets: 0, wides: 1, noBalls: 1, economy: 11.0, bowlingAverage: null, strikeRate: null },
  });
  await db.bowlingInnings.create({
    data: { inningsId: liveInnings.id, playerId: players[12].id, teamId: liveMatch.awayTeamId, overs: 2, balls: 12, maidens: 0, runs: 15, wickets: 0, wides: 1, noBalls: 0, economy: 7.5, bowlingAverage: null, strikeRate: null },
  });

  // Create ball-by-ball for live match (last few overs)
  const overStart = 8;
  const balls = [
    { over: 8, ball: 1, runs: 1, isFour: false, isSix: false, striker: players[0].id, nonStriker: players[1].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 8, ball: 2, runs: 0, isFour: false, isSix: false, striker: players[0].id, nonStriker: players[1].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 8, ball: 3, runs: 4, isFour: true, isSix: false, striker: players[0].id, nonStriker: players[1].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 8, ball: 4, runs: 1, isFour: false, isSix: false, striker: players[0].id, nonStriker: players[1].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 8, ball: 5, runs: 6, isFour: false, isSix: true, striker: players[1].id, nonStriker: players[0].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 8, ball: 6, runs: 0, isFour: false, isSix: false, striker: players[1].id, nonStriker: players[0].id, bowler: players[14].id, type: 'NORMAL' },
    { over: 9, ball: 1, runs: 1, isFour: false, isSix: false, striker: players[1].id, nonStriker: players[0].id, bowler: players[12].id, type: 'NORMAL' },
    { over: 9, ball: 2, runs: 0, isFour: false, isSix: false, striker: players[1].id, nonStriker: players[0].id, bowler: players[12].id, type: 'NORMAL', isWicket: true, wicketType: 'BOWLED', wicketBatsman: players[0].id },
    { over: 9, ball: 3, runs: 0, isFour: false, isSix: false, striker: players[2].id, nonStriker: players[1].id, bowler: players[12].id, type: 'NORMAL' },
    { over: 9, ball: 4, runs: 4, isFour: true, isSix: false, striker: players[2].id, nonStriker: players[1].id, bowler: players[12].id, type: 'NORMAL' },
    { over: 9, ball: 5, runs: 2, isFour: false, isSix: false, striker: players[2].id, nonStriker: players[1].id, bowler: players[12].id, type: 'WIDE', wideRuns: 1, extraRuns: 1 },
    { over: 9, ball: 6, runs: 1, isFour: false, isSix: false, striker: players[2].id, nonStriker: players[1].id, bowler: players[12].id, type: 'NORMAL' },
    { over: 10, ball: 1, runs: 0, isFour: false, isSix: false, striker: players[1].id, nonStriker: players[2].id, bowler: players[3].id, type: 'NORMAL' },
    { over: 10, ball: 2, runs: 1, isFour: false, isSix: false, striker: players[1].id, nonStriker: players[2].id, bowler: players[3].id, type: 'NORMAL', isFreeHit: true },
  ];

  const createdBalls: string[] = [];
  for (const b of balls) {
    const ball = await db.ballByBall.create({
      data: {
        matchId: liveMatch.id,
        inningsId: liveInnings.id,
        overNumber: b.over,
        ballNumber: b.ball,
        totalBallNumber: (b.over - 1) * 6 + b.ball,
        strikerId: b.striker,
        nonStrikerId: b.nonStriker,
        bowlerId: b.bowler,
        deliveryType: b.type,
        runsScored: b.runs,
        isFour: b.isFour,
        isSix: b.isSix,
        isWicket: b.isWicket || false,
        wicketType: b.wicketType || null,
        wicketBatsmanId: b.wicketBatsman || null,
        extraRuns: b.extraRuns || 0,
        wideRuns: b.wideRuns || 0,
        isFreeHit: b.isFreeHit || false,
        commentary: generateCommentary(b),
      },
    });
    createdBalls.push(ball.id);
  }

  // Create commentary for live match
  const lastFiveBalls = balls.slice(-5);
  for (let i = 0; i < lastFiveBalls.length; i++) {
    const b = lastFiveBalls[i];
    await db.commentary.create({
      data: {
        matchId: liveMatch.id,
        inningsId: liveInnings.id,
        ballId: createdBalls[createdBalls.length - 5 + i],
        overNumber: b.over,
        ballNumber: b.ball,
        text: generateCommentary(b),
        type: 'AUTO',
        isHighlight: b.isSix || b.isWicket,
      },
    });
  }

  // Create awards
  for (const [idx, desc] of ['Stunning 78 off 45 balls', 'All-round performance: 55 runs and 3 wickets', 'Match-winning 82 off 50 balls', 'Explosive 95 off 48 balls', 'Devastating 4/18 in 4 overs'].entries()) {
    await db.award.create({ data: { matchId: matches[idx].id, playerId: idx === 1 ? players[4].id : idx === 2 ? players[2].id : idx === 3 ? players[0].id : idx === 4 ? players[3].id : players[1].id, awardType: 'MAN_OF_THE_MATCH', description: desc } });
  }

  // Create tournament statistics
  for (const s of [
    { pIdx: 1, cat: 'RUNS', val: 215, rank: 1 },
    { pIdx: 0, cat: 'RUNS', val: 198, rank: 2 },
    { pIdx: 2, cat: 'RUNS', val: 167, rank: 3 },
    { pIdx: 4, cat: 'RUNS', val: 155, rank: 4 },
    { pIdx: 3, cat: 'WICKETS', val: 12, rank: 1 },
    { pIdx: 14, cat: 'WICKETS', val: 8, rank: 2 },
    { pIdx: 4, cat: 'WICKETS', val: 7, rank: 3 },
    { pIdx: 1, cat: 'SIXES', val: 14, rank: 1 },
    { pIdx: 0, cat: 'SIXES', val: 11, rank: 2 },
    { pIdx: 3, cat: 'ECONOMY', val: 6.2, rank: 1 },
    { pIdx: 14, cat: 'ECONOMY', val: 7.1, rank: 2 },
  ]) {
    await db.tournamentStatistic.create({ data: { tournamentId: tournament.id, playerId: players[s.pIdx].id, category: s.cat, value: s.val, rank: s.rank } });
  }

  // Create subscriptions
  await db.subscription.create({ data: { userId: users[0].id, plan: 'ENTERPRISE', status: 'ACTIVE', startDate: new Date('2025-01-01'), endDate: new Date('2026-01-01'), amount: 9999, currency: 'INR' } });
  await db.subscription.create({ data: { userId: users[1].id, plan: 'PRO', status: 'ACTIVE', startDate: new Date('2025-02-01'), endDate: new Date('2025-08-01'), amount: 499, currency: 'INR' } });
  await db.subscription.create({ data: { userId: users[3].id, plan: 'PREMIUM', status: 'ACTIVE', startDate: new Date('2025-01-15'), endDate: new Date('2025-07-15'), amount: 199, currency: 'INR' } });

  // Create notifications
  for (const n of [
    { userId: users[1].id, title: 'Match Starting', body: 'Mumbai Titans vs Kolkata Knights is about to begin!', type: 'MATCH', isRead: false },
    { userId: users[1].id, title: 'Tournament Update', body: 'You have been invited to CPL 2025 Semi-Finals', type: 'TOURNAMENT', isRead: false },
    { userId: users[1].id, title: 'New Follower', body: 'Virat Kohli started following you', type: 'SOCIAL', isRead: true },
    { userId: users[4].id, title: 'Live Match', body: 'Mumbai Titans vs Kolkata Knights is live! 87/2 in 10.2 overs', type: 'MATCH', isRead: false },
  ]) {
    await db.notification.create({ data: n });
  }

  // Create achievements
  for (const a of [
    { userId: users[1].id, badge: 'FIRST_MATCH', title: 'First Match', description: 'Scored your first match', icon: '1' },
    { userId: users[1].id, badge: 'CENTURY', title: 'Century Maker', description: 'Scored a century in a match', icon: '2' },
    { userId: users[1].id, badge: 'CAPTAIN', title: 'Born Leader', description: 'Became a team captain', icon: '3' },
    { userId: users[1].id, badge: '5_WICKETS', title: 'Five-Fer', description: 'Took 5 wickets in an innings', icon: '4' },
  ]) {
    await db.userAchievement.create({ data: a });
  }

  // Create audit logs
  for (const log of [
    { userId: users[0].id, action: 'CREATE', resource: 'TOURNAMENT', details: '{"name":"CPL 2025"}' },
    { userId: users[1].id, action: 'UPDATE', resource: 'TEAM', details: '{"name":"Mumbai Titans"}' },
    { userId: users[3].id, action: 'CREATE', resource: 'MATCH', details: '{"matchNumber":6}' },
  ]) {
    await db.auditLog.create({ data: log });
  }

  console.log('Seed completed successfully!');
}

function generateCommentary(ball: { over: number; ball: number; runs: number; isFour: boolean; isSix: boolean; isWicket?: boolean; wicketType?: string; type: string; wideRuns?: number }): string {
  if (ball.isWicket && ball.wicketType === 'BOWLED') return `BOWLED! What a delivery! The stumps are shattered. ${ball.over}.${ball.ball}`;
  if (ball.isSix) return `SIX! That's massive! Cleared the ropes with ease. ${ball.over}.${ball.ball}`;
  if (ball.isFour) return `FOUR! Beautifully timed shot through the gap. ${ball.over}.${ball.ball}`;
  if (ball.type === 'WIDE') return `Wide ball! Extra run added. ${ball.over}.${ball.ball}`;
  if (ball.runs === 0) return `Dot ball. Good bowling, no run scored. ${ball.over}.${ball.ball}`;
  if (ball.runs === 1) return `Pushed into the gap for a single. ${ball.over}.${ball.ball}`;
  if (ball.runs === 2) return `Quick running between the wickets, two runs taken. ${ball.over}.${ball.ball}`;
  return `${ball.runs} run${ball.runs > 1 ? 's' : ''}. ${ball.over}.${ball.ball}`;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
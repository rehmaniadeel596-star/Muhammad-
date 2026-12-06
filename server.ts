import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.resolve(__dirname, 'database.json');

// Default initial database schema
const defaultData = {
  users: [
    {
      id: 'usr_admin',
      email: 'derexgaming01@gmail.com',
      password: 'admin123',
      ign: 'DerexGaming',
      uid: '1000001',
      avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150',
      role: 'admin',
      depositedCoins: 5000,
      winningCoins: 2500,
      banned: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'usr_player1',
      email: 'player@iqbattlezone.com',
      password: 'player123',
      ign: 'ProKillerFF',
      uid: '987654321',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      role: 'user',
      depositedCoins: 300,
      winningCoins: 150,
      banned: false,
      createdAt: new Date().toISOString()
    }
  ],
  matches: [
    {
      id: 'mat_1',
      title: 'Free Fire Daily Clash Squad Championship',
      gameMode: 'Clash Squad',
      map: 'Bermuda',
      entryFee: 50,
      prizePool: 1500,
      perKillReward: 10,
      maxSlots: 12,
      joinedPlayers: ['usr_player1'],
      status: 'Upcoming',
      startTime: new Date(Date.now() + 3600000 * 2).toISOString(),
      roomId: 'ROOM-FF-8821',
      roomPass: 'iq99',
      loseToWinReturn: 5,
      winnerId: null,
      createdBy: 'usr_admin'
    },
    {
      id: 'mat_2',
      title: 'Lone Wolf 1v1 High Stakes Showdown',
      gameMode: 'Lone Wolf',
      map: 'Training Grounds',
      entryFee: 100,
      prizePool: 800,
      perKillReward: 0,
      maxSlots: 2,
      joinedPlayers: [],
      status: 'Upcoming',
      startTime: new Date(Date.now() + 3600000 * 4).toISOString(),
      roomId: '',
      roomPass: '',
      loseToWinReturn: 10,
      winnerId: null,
      createdBy: 'usr_admin'
    },
    {
      id: 'mat_3',
      title: 'Battle Royale Full Map Survival',
      gameMode: 'Battle Royale',
      map: 'Purgatory',
      entryFee: 50,
      prizePool: 2500,
      perKillReward: 15,
      maxSlots: 48,
      joinedPlayers: ['usr_player1'],
      status: 'Live',
      startTime: new Date(Date.now() - 600000).toISOString(),
      roomId: 'BR-9932-IQ',
      roomPass: 'battle2026',
      loseToWinReturn: 5,
      winnerId: null,
      createdBy: 'usr_admin'
    }
  ],
  deposits: [
    {
      id: 'dep_1',
      userId: 'usr_player1',
      userIgn: 'ProKillerFF',
      amount: 500,
      method: 'Easypaisa',
      trxId: 'TRX987654321',
      screenshotUrl: '',
      status: 'Approved',
      adminNote: 'Verified payment against Easypaisa # Muhammad Irfan',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ],
  withdrawals: [
    {
      id: 'wd_1',
      userId: 'usr_player1',
      userIgn: 'ProKillerFF',
      amount: 200,
      method: 'JazzCash',
      accountNumber: '03009876543',
      accountTitle: 'ProKillerFF',
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString()
    }
  ],
  transactions: [
    {
      id: 'tx_1',
      userId: 'usr_player1',
      type: 'Deposit',
      amount: 500,
      description: 'Approved deposit via Easypaisa',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'tx_2',
      userId: 'usr_player1',
      type: 'Entry Fee',
      amount: -50,
      description: 'Joined match: Free Fire Daily Clash Squad Championship',
      createdAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  disputes: [],
  settings: {
    minEntryFee: 50,
    coinToPkrRate: 1,
    paymentAccountTitle: 'Muhammad Irfan',
    easypaisaNumber: '03001234567',
    jazzcashNumber: '03011234567',
    bankDetails: 'Meezan Bank - Account # 01029384756 (Title: Muhammad Irfan)',
    bannerText: 'Welcome to IQ Battle Zone! Free Fire Daily Tournaments, Custom Rooms & Instant Withdrawals.',
    webLockEnabled: false,
    webLockPin: '1234'
  }
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const db = JSON.parse(raw);
    // Ensure derexgaming01@gmail.com is always admin in existing DB
    const adminUser = db.users.find((u: any) => u.email === 'derexgaming01@gmail.com');
    if (adminUser) {
      adminUser.role = 'admin';
    }
    return db;
  } catch (err) {
    console.error('Error reading DB, falling back to default:', err);
    return defaultData;
  }
}

function writeDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.email === email && u.password === password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (user.banned) {
      return res.status(403).json({ error: 'This account has been banned by admin.' });
    }
    if (user.email === 'derexgaming01@gmail.com') {
      user.role = 'admin';
      writeDB(db);
    }
    res.json({ success: true, user });
  });

  // Auth: Signup
  app.post('/api/auth/signup', (req, res) => {
    const { email, password, ign, uid, avatar } = req.body;
    const db = readDB();
    if (db.users.some((u: any) => u.email === email)) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const isAdminEmail = email === 'derexgaming01@gmail.com';
    const newUser = {
      id: 'usr_' + Date.now(),
      email,
      password,
      ign: ign || (isAdminEmail ? 'DerexGaming' : 'FF_Player'),
      uid: uid || '99999999',
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      role: isAdminEmail ? 'admin' : 'user',
      depositedCoins: isAdminEmail ? 5000 : 50, // Welcome bonus
      winningCoins: isAdminEmail ? 2500 : 0,
      banned: false,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    db.transactions.push({
      id: 'tx_' + Date.now(),
      userId: newUser.id,
      type: 'Admin Grant',
      amount: newUser.depositedCoins,
      description: isAdminEmail ? 'Owner initial balance' : 'Welcome bonus coins',
      createdAt: new Date().toISOString()
    });
    writeDB(db);
    res.json({ success: true, user: newUser });
  });

  // Get user profile & wallet
  app.get('/api/users/:id', (req, res) => {
    const db = readDB();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const transactions = db.transactions.filter((t: any) => t.userId === user.id);
    res.json({ user, transactions });
  });

  // Update Profile
  app.put('/api/users/:id', (req, res) => {
    const { ign, uid, avatar, password } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (ign) user.ign = ign;
    if (uid) user.uid = uid;
    if (avatar) user.avatar = avatar;
    if (password) user.password = password;
    writeDB(db);
    res.json({ success: true, user });
  });

  // Matches list
  app.get('/api/matches', (req, res) => {
    const db = readDB();
    res.json({ matches: db.matches, settings: db.settings });
  });

  // Join match (Atomic balance check and deduction)
  app.post('/api/matches/:id/join', (req, res) => {
    const { userId } = req.body;
    const db = readDB();
    const match = db.matches.find((m: any) => m.id === req.params.id);
    const user = db.users.find((u: any) => u.id === userId);

    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (match.status !== 'Upcoming') return res.status(400).json({ error: 'Match is already live or completed' });
    if (match.joinedPlayers.includes(userId)) return res.status(400).json({ error: 'Already joined this match' });
    if (match.joinedPlayers.length >= match.maxSlots) return res.status(400).json({ error: 'Match is full' });

    const totalBalance = user.depositedCoins + user.winningCoins;
    if (totalBalance < match.entryFee) {
      return res.status(400).json({ error: `Insufficient balance. Entry fee is ${match.entryFee} Coins.` });
    }

    // Deduct from deposited first, then winning
    let feeRemaining = match.entryFee;
    if (user.depositedCoins >= feeRemaining) {
      user.depositedCoins -= feeRemaining;
    } else {
      feeRemaining -= user.depositedCoins;
      user.depositedCoins = 0;
      user.winningCoins -= feeRemaining;
    }

    match.joinedPlayers.push(userId);

    db.transactions.push({
      id: 'tx_' + Date.now(),
      userId: user.id,
      type: 'Entry Fee',
      amount: -match.entryFee,
      description: `Joined match: ${match.title}`,
      createdAt: new Date().toISOString()
    });

    writeDB(db);
    res.json({ success: true, match, user });
  });

  // Create Custom Room
  app.post('/api/rooms/create', (req, res) => {
    const { userId, title, gameMode, map, entryFee, prizePool, perKillReward, maxSlots, loseToWinReturn } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.id === userId);

    if (!user) return res.status(404).json({ error: 'User not found' });
    const minFee = db.settings.minEntryFee || 50;
    if (Number(entryFee) < minFee) {
      return res.status(400).json({ error: `Minimum entry fee is ${minFee} Coins.` });
    }

    // Creator pays hosting stake or entry fee (let's say entryFee or 50 coins creation fee)
    const hostFee = Number(entryFee);
    const totalBalance = user.depositedCoins + user.winningCoins;
    if (totalBalance < hostFee) {
      return res.status(400).json({ error: `Insufficient balance to host room. Required: ${hostFee} Coins.` });
    }

    if (user.depositedCoins >= hostFee) {
      user.depositedCoins -= hostFee;
    } else {
      let rem = hostFee - user.depositedCoins;
      user.depositedCoins = 0;
      user.winningCoins -= rem;
    }

    const newMatch = {
      id: 'mat_' + Date.now(),
      title: title || `${user.ign}'s Custom ${gameMode} Room`,
      gameMode: gameMode || 'Lone Wolf',
      map: map || 'Bermuda',
      entryFee: Number(entryFee),
      prizePool: Number(prizePool) || Number(entryFee) * Number(maxSlots),
      perKillReward: Number(perKillReward) || 0,
      maxSlots: Number(maxSlots) || 12,
      joinedPlayers: [userId],
      status: 'Upcoming',
      startTime: new Date(Date.now() + 1800000).toISOString(),
      roomId: 'CUSTOM-' + Math.floor(1000 + Math.random() * 9000),
      roomPass: Math.random().toString(36).substring(2, 8),
      loseToWinReturn: Number(loseToWinReturn) || 5,
      winnerId: null,
      createdBy: userId
    };

    db.matches.push(newMatch);
    db.transactions.push({
      id: 'tx_' + Date.now(),
      userId: user.id,
      type: 'Entry Fee',
      amount: -hostFee,
      description: `Created custom room: ${newMatch.title}`,
      createdAt: new Date().toISOString()
    });

    writeDB(db);
    res.json({ success: true, match: newMatch, user });
  });

  // Deposit Request
  app.post('/api/deposit', (req, res) => {
    const { userId, amount, method, trxId, screenshotUrl } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Invalid deposit amount' });
    if (!trxId) return res.status(400).json({ error: 'Transaction ID (Trx ID) is required' });

    const newDep = {
      id: 'dep_' + Date.now(),
      userId,
      userIgn: user.ign,
      amount: Number(amount),
      method: method || 'Easypaisa',
      trxId,
      screenshotUrl: screenshotUrl || '',
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString()
    };

    db.deposits.push(newDep);
    writeDB(db);
    res.json({ success: true, deposit: newDep });
  });

  // Withdrawal Request
  app.post('/api/withdraw', (req, res) => {
    const { userId, amount, method, accountNumber, accountTitle } = req.body;
    const db = readDB();
    const user = db.users.find((u: any) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const amt = Number(amount);
    if (!amt || amt <= 0) return res.status(400).json({ error: 'Invalid withdrawal amount' });

    // Deduct from winning coins first, then deposited coins (or let's lock/deduct immediately)
    const totalBalance = user.depositedCoins + user.winningCoins;
    if (totalBalance < amt) {
      return res.status(400).json({ error: 'Insufficient balance for withdrawal' });
    }

    if (user.winningCoins >= amt) {
      user.winningCoins -= amt;
    } else {
      let rem = amt - user.winningCoins;
      user.winningCoins = 0;
      user.depositedCoins -= rem;
    }

    const newWd = {
      id: 'wd_' + Date.now(),
      userId,
      userIgn: user.ign,
      amount: amt,
      method: method || 'Easypaisa',
      accountNumber,
      accountTitle: accountTitle || user.ign,
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString()
    };

    db.withdrawals.push(newWd);
    db.transactions.push({
      id: 'tx_' + Date.now(),
      userId,
      type: 'Withdrawal',
      amount: -amt,
      description: `Withdrawal request of ${amt} Coins via ${method}`,
      createdAt: new Date().toISOString()
    });

    writeDB(db);
    res.json({ success: true, withdrawal: newWd, user });
  });

  // Submit Dispute / Result
  app.post('/api/matches/:id/dispute', (req, res) => {
    const { userId, issueDescription, screenshotUrl } = req.body;
    const db = readDB();
    const match = db.matches.find((m: any) => m.id === req.params.id);
    const user = db.users.find((u: any) => u.id === userId);
    if (!match || !user) return res.status(404).json({ error: 'Match or User not found' });

    const newDisp = {
      id: 'disp_' + Date.now(),
      matchId: match.id,
      matchTitle: match.title,
      userId,
      userIgn: user.ign,
      issueDescription,
      screenshotUrl: screenshotUrl || '',
      status: 'Open',
      createdAt: new Date().toISOString()
    };

    db.disputes.push(newDisp);
    writeDB(db);
    res.json({ success: true, dispute: newDisp });
  });

  // Leaderboard
  app.get('/api/leaderboard', (req, res) => {
    const db = readDB();
    const sortedUsers = [...db.users]
      .filter((u: any) => !u.banned)
      .sort((a: any, b: any) => (b.winningCoins + b.depositedCoins) - (a.winningCoins + a.depositedCoins))
      .slice(0, 20)
      .map((u: any) => ({
        id: u.id,
        ign: u.ign,
        uid: u.uid,
        avatar: u.avatar,
        totalCoins: u.winningCoins + u.depositedCoins,
        winningCoins: u.winningCoins
      }));
    res.json({ leaderboard: sortedUsers });
  });

  // --- ADMIN API ROUTES ---
  app.get('/api/admin/data', (req, res) => {
    const db = readDB();
    const totalCoinsInCirculation = db.users.reduce((acc: number, u: any) => acc + u.depositedCoins + u.winningCoins, 0);
    const stats = {
      totalUsers: db.users.length,
      activeMatches: db.matches.filter((m: any) => m.status === 'Live' || m.status === 'Upcoming').length,
      totalCoins: totalCoinsInCirculation,
      pendingDeposits: db.deposits.filter((d: any) => d.status === 'Pending').length,
      pendingWithdrawals: db.withdrawals.filter((w: any) => w.status === 'Pending').length,
    };
    res.json({
      stats,
      users: db.users,
      matches: db.matches,
      deposits: db.deposits,
      withdrawals: db.withdrawals,
      disputes: db.disputes,
      settings: db.settings
    });
  });

  // Approve / Reject Deposit
  app.post('/api/admin/deposits/:id', (req, res) => {
    const { action, adminNote } = req.body; // 'Approve' or 'Reject'
    const db = readDB();
    const dep = db.deposits.find((d: any) => d.id === req.params.id);
    if (!dep) return res.status(404).json({ error: 'Deposit not found' });
    if (dep.status !== 'Pending') return res.status(400).json({ error: 'Deposit already processed' });

    dep.adminNote = adminNote || '';
    if (action === 'Approve') {
      dep.status = 'Approved';
      const user = db.users.find((u: any) => u.id === dep.userId);
      if (user) {
        user.depositedCoins += dep.amount;
        db.transactions.push({
          id: 'tx_' + Date.now(),
          userId: user.id,
          type: 'Deposit',
          amount: dep.amount,
          description: `Deposit approved: +${dep.amount} Coins (${dep.method})`,
          createdAt: new Date().toISOString()
        });
      }
    } else {
      dep.status = 'Rejected';
    }

    writeDB(db);
    res.json({ success: true, deposit: dep });
  });

  // Approve / Reject Withdrawal
  app.post('/api/admin/withdrawals/:id', (req, res) => {
    const { action, adminNote } = req.body; // 'Approve' or 'Reject'
    const db = readDB();
    const wd = db.withdrawals.find((w: any) => w.id === req.params.id);
    if (!wd) return res.status(404).json({ error: 'Withdrawal not found' });
    if (wd.status !== 'Pending') return res.status(400).json({ error: 'Withdrawal already processed' });

    wd.adminNote = adminNote || '';
    const user = db.users.find((u: any) => u.id === wd.userId);

    if (action === 'Approve') {
      wd.status = 'Approved';
    } else {
      wd.status = 'Rejected';
      // Refund coins to user if rejected
      if (user) {
        user.winningCoins += wd.amount;
        db.transactions.push({
          id: 'tx_' + Date.now(),
          userId: user.id,
          type: 'Admin Grant',
          amount: wd.amount,
          description: `Withdrawal rejected & refunded: +${wd.amount} Coins`,
          createdAt: new Date().toISOString()
        });
      }
    }

    writeDB(db);
    res.json({ success: true, withdrawal: wd });
  });

  // Admin Match Management (Create, Update, Declare Winner, Publish Room ID)
  app.post('/api/admin/matches', (req, res) => {
    const { title, gameMode, map, entryFee, prizePool, perKillReward, maxSlots, startTime, roomId, roomPass, loseToWinReturn } = req.body;
    const db = readDB();
    const minFee = db.settings.minEntryFee || 50;
    if (Number(entryFee) < minFee) {
      return res.status(400).json({ error: `Minimum entry fee is ${minFee} Coins.` });
    }

    const newMatch = {
      id: 'mat_' + Date.now(),
      title,
      gameMode: gameMode || 'Clash Squad',
      map: map || 'Bermuda',
      entryFee: Number(entryFee),
      prizePool: Number(prizePool) || 1500,
      perKillReward: Number(perKillReward) || 0,
      maxSlots: Number(maxSlots) || 12,
      joinedPlayers: [],
      status: 'Upcoming',
      startTime: startTime || new Date(Date.now() + 3600000).toISOString(),
      roomId: roomId || 'ROOM-' + Math.floor(1000 + Math.random() * 9000),
      roomPass: roomPass || 'iq2026',
      loseToWinReturn: Number(loseToWinReturn) || 5,
      winnerId: null,
      createdBy: 'usr_admin'
    };

    db.matches.push(newMatch);
    writeDB(db);
    res.json({ success: true, match: newMatch });
  });

  app.put('/api/admin/matches/:id', (req, res) => {
    const { status, roomId, roomPass, winnerId, loseToWinReturn } = req.body;
    const db = readDB();
    const match = db.matches.find((m: any) => m.id === req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    if (status) match.status = status;
    if (roomId !== undefined) match.roomId = roomId;
    if (roomPass !== undefined) match.roomPass = roomPass;
    if (loseToWinReturn !== undefined) match.loseToWinReturn = Number(loseToWinReturn);

    // If declaring a winner, distribute prize and Lose-to-Win consolation returns
    if (winnerId && winnerId !== match.winnerId) {
      match.winnerId = winnerId;
      match.status = 'Completed';
      const winner = db.users.find((u: any) => u.id === winnerId);
      if (winner) {
        winner.winningCoins += match.prizePool;
        db.transactions.push({
          id: 'tx_' + Date.now(),
          userId: winner.id,
          type: 'Prize Win',
          amount: match.prizePool,
          description: `Won tournament: ${match.title} (+${match.prizePool} Coins)`,
          createdAt: new Date().toISOString()
        });
      }

      // Distribute Lose-to-Win return to other joined players if enabled
      if (match.loseToWinReturn > 0) {
        match.joinedPlayers.forEach((pid: string) => {
          if (pid !== winnerId) {
            const loser = db.users.find((u: any) => u.id === pid);
            if (loser) {
              loser.winningCoins += match.loseToWinReturn;
              db.transactions.push({
                id: 'tx_' + Date.now() + '_' + pid,
                userId: loser.id,
                type: 'Lose to Win Refund',
                amount: match.loseToWinReturn,
                description: `Consolation return for ${match.title} (+${match.loseToWinReturn} Coins)`,
                createdAt: new Date().toISOString()
              });
            }
          }
        });
      }
    }

    writeDB(db);
    res.json({ success: true, match });
  });

  // Admin User Coin Grant / Deduction & Ban
  app.post('/api/admin/users/:id/coins', (req, res) => {
    const { amount, type, note } = req.body; // type: 'add' or 'deduct'
    const db = readDB();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const amt = Number(amount);

    if (type === 'add') {
      user.depositedCoins += amt;
    } else {
      user.depositedCoins = Math.max(0, user.depositedCoins - amt);
    }

    db.transactions.push({
      id: 'tx_' + Date.now(),
      userId: user.id,
      type: 'Admin Grant',
      amount: type === 'add' ? amt : -amt,
      description: note || `Admin manual coin adjustment: ${type === 'add' ? '+' : '-'}${amt}`,
      createdAt: new Date().toISOString()
    });

    writeDB(db);
    res.json({ success: true, user });
  });

  app.post('/api/admin/users/:id/ban', (req, res) => {
    const db = readDB();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.banned = !user.banned;
    writeDB(db);
    res.json({ success: true, user });
  });

  // Update App Settings
  app.put('/api/admin/settings', (req, res) => {
    const { minEntryFee, paymentAccountTitle, easypaisaNumber, jazzcashNumber, bankDetails, bannerText, webLockEnabled, webLockPin } = req.body;
    const db = readDB();
    if (minEntryFee !== undefined) db.settings.minEntryFee = Number(minEntryFee);
    if (paymentAccountTitle !== undefined) db.settings.paymentAccountTitle = paymentAccountTitle;
    if (easypaisaNumber !== undefined) db.settings.easypaisaNumber = easypaisaNumber;
    if (jazzcashNumber !== undefined) db.settings.jazzcashNumber = jazzcashNumber;
    if (bankDetails !== undefined) db.settings.bankDetails = bankDetails;
    if (bannerText !== undefined) db.settings.bannerText = bannerText;
    if (webLockEnabled !== undefined) db.settings.webLockEnabled = Boolean(webLockEnabled);
    if (webLockPin !== undefined) db.settings.webLockPin = webLockPin;

    writeDB(db);
    res.json({ success: true, settings: db.settings });
  });

  // Fallback for unhandled API routes to return JSON instead of HTML
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Vite middleware in development
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`IQ Battle Zone server running at http://localhost:${port}`);
  });
}

startServer();

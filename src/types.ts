export interface User {
  id: string;
  email: string;
  ign: string;
  uid: string;
  avatar: string;
  role: 'admin' | 'user';
  depositedCoins: number;
  winningCoins: number;
  banned: boolean;
  createdAt: string;
}

export interface Match {
  id: string;
  title: string;
  gameMode: 'Lone Wolf' | 'Clash Squad' | 'Battle Royale' | 'Lose to Win';
  map: string;
  entryFee: number;
  prizePool: number;
  perKillReward: number;
  maxSlots: number;
  joinedPlayers: string[];
  status: 'Upcoming' | 'Live' | 'Completed';
  startTime: string;
  roomId?: string;
  roomPass?: string;
  loseToWinReturn: number;
  winnerId?: string | null;
  createdBy: string;
}

export interface Deposit {
  id: string;
  userId: string;
  userIgn: string;
  amount: number;
  method: 'Easypaisa' | 'JazzCash' | 'Bank Transfer';
  trxId: string;
  screenshotUrl?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminNote?: string;
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  userIgn: string;
  amount: number;
  method: 'Easypaisa' | 'JazzCash' | 'Bank Transfer';
  accountNumber: string;
  accountTitle: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminNote?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'Deposit' | 'Withdrawal' | 'Entry Fee' | 'Prize Win' | 'Admin Grant' | 'Lose to Win Refund';
  amount: number;
  description: string;
  createdAt: string;
}

export interface Dispute {
  id: string;
  matchId: string;
  matchTitle?: string;
  userId: string;
  userIgn: string;
  issueDescription: string;
  screenshotUrl?: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface Settings {
  minEntryFee: number;
  coinToPkrRate: number;
  paymentAccountTitle: string;
  easypaisaNumber: string;
  jazzcashNumber: string;
  bankDetails: string;
  bannerText: string;
  webLockEnabled: boolean;
  webLockPin: string;
}

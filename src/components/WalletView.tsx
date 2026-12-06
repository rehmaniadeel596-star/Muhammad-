import React, { useState, useEffect } from 'react';
import { User, Transaction, Deposit, Withdrawal, Settings } from '../types';
import { Wallet, ArrowDownRight, ArrowUpRight, History, Shield, CheckCircle, Clock, XCircle, Copy, AlertCircle } from 'lucide-react';

interface WalletViewProps {
  user: User;
  settings: Settings;
  onUserUpdated: (updatedUser: User) => void;
}

export const WalletView: React.FC<WalletViewProps> = ({ user, settings, onUserUpdated }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [activeModal, setActiveModal] = useState<'deposit' | 'withdraw' | null>(null);

  // Deposit Form
  const [depositAmount, setDepositAmount] = useState<number>(500);
  const [depositMethod, setDepositMethod] = useState<'Easypaisa' | 'JazzCash' | 'Bank Transfer'>('Easypaisa');
  const [trxId, setTrxId] = useState('');
  const [depLoading, setDepLoading] = useState(false);
  const [depSuccess, setDepSuccess] = useState('');

  // Withdrawal Form
  const [withdrawAmount, setWithdrawAmount] = useState<number>(200);
  const [withdrawMethod, setWithdrawMethod] = useState<'Easypaisa' | 'JazzCash' | 'Bank Transfer'>('Easypaisa');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountTitle, setAccountTitle] = useState('');
  const [wdLoading, setWdLoading] = useState(false);
  const [wdError, setWdError] = useState('');
  const [wdSuccess, setWdSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, [user.id]);

  const fetchUserData = async () => {
    try {
      const res = await fetch(`/api/users/${user.id}`);
      const data = await res.json();
      if (res.ok) {
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepLoading(true);
    setDepSuccess('');
    try {
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          amount: depositAmount,
          method: depositMethod,
          trxId
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setDepSuccess('Deposit request submitted successfully! Admin will verify and approve within 15 minutes.');
      setTrxId('');
      fetchUserData();
      setTimeout(() => setActiveModal(null), 2500);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDepLoading(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWdError('');
    setWdSuccess('');

    const totalBalance = (user.depositedCoins || 0) + (user.winningCoins || 0);
    if (withdrawAmount > totalBalance) {
      setWdError('Insufficient balance for this withdrawal request.');
      return;
    }

    setWdLoading(true);
    try {
      const res = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          amount: withdrawAmount,
          method: withdrawMethod,
          accountNumber,
          accountTitle: accountTitle || user.ign
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onUserUpdated(data.user);
      setWdSuccess('Withdrawal request submitted! Funds locked securely for payout.');
      fetchUserData();
      setTimeout(() => setActiveModal(null), 2500);
    } catch (err: any) {
      setWdError(err.message);
    } finally {
      setWdLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalCoins = (user.depositedCoins || 0) + (user.winningCoins || 0);

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-5xl mx-auto">
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-br from-[#131822] via-[#1a2130] to-[#131822] border border-[#222A3A] rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#6366F1]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="text-xs font-semibold text-[#94A3B8] tracking-wider uppercase mb-1">Total Wallet Balance</div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] tracking-tight tabular-nums flex items-baseline gap-2">
              {totalCoins} <span className="text-sm font-medium text-amber-400">Coins</span>
              <span className="text-sm font-normal text-[#94A3B8]">(Rs. {totalCoins})</span>
            </div>
            <div className="text-xs text-[#14B8A6] mt-1 font-medium">Exchange Rate: 1 Coin = 1 PKR</div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveModal('deposit')}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#6366F1] hover:bg-[#4f46e5] text-white font-medium text-xs rounded-xl shadow-lg shadow-[#6366F1]/20 transition-all flex items-center justify-center gap-2"
            >
              <ArrowDownRight className="w-4 h-4" /> Deposit Coins
            </button>
            <button
              onClick={() => setActiveModal('withdraw')}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#131822] hover:bg-[#222A3A] text-[#F8FAFC] border border-[#222A3A] font-medium text-xs rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <ArrowUpRight className="w-4 h-4" /> Withdraw
            </button>
          </div>
        </div>

        {/* Deposited vs Winning Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#222A3A]">
          <div className="bg-[#0B0E14] p-4 rounded-xl border border-[#222A3A]">
            <div className="text-xs text-[#94A3B8] mb-1">Deposited Balance</div>
            <div className="text-lg font-bold text-[#F8FAFC] tabular-nums">{user.depositedCoins || 0} Coins</div>
            <div className="text-[10px] text-[#64748B] mt-0.5">Used for tournament entry fees & custom rooms</div>
          </div>

          <div className="bg-[#0B0E14] p-4 rounded-xl border border-[#222A3A]">
            <div className="text-xs text-[#94A3B8] mb-1">Winning Balance (Cashable)</div>
            <div className="text-lg font-bold text-amber-400 tabular-nums">{user.winningCoins || 0} Coins</div>
            <div className="text-[10px] text-[#64748B] mt-0.5">Won from tournaments & per-kill rewards</div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center text-[#6366F1]">
            <History className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-[#F8FAFC]">Transaction History</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12 text-sm text-[#94A3B8]">No transactions recorded yet.</div>
        ) : (
          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    tx.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                  }`}>
                    {tx.amount > 0 ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#F8FAFC]">{tx.description}</div>
                    <div className="text-[10px] text-[#94A3B8]">{new Date(tx.createdAt).toLocaleString()}</div>
                  </div>
                </div>
                <div className={`text-xs font-bold tabular-nums ${tx.amount > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Coins
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {activeModal === 'deposit' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#131822] border border-[#222A3A] rounded-2xl p-6 shadow-2xl relative">
            <h2 className="text-lg font-bold text-[#F8FAFC] mb-2">Deposit Funds (1 Coin = 1 PKR)</h2>
            <p className="text-xs text-[#94A3B8] mb-4">Send payment to our official merchant account below, then submit your Transaction ID.</p>

            {/* Admin Payment Details Box */}
            <div className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl mb-5 space-y-2 text-xs">
              <div className="flex justify-between items-center text-[#94A3B8]">
                <span>Account Title:</span>
                <span className="font-bold text-[#F8FAFC]">{settings.paymentAccountTitle || 'Muhammad Irfan'}</span>
              </div>
              <div className="flex justify-between items-center text-[#94A3B8]">
                <span>Easypaisa Number:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-amber-400">{settings.easypaisaNumber || '03001234567'}</span>
                  <button onClick={() => copyToClipboard(settings.easypaisaNumber || '03001234567')} className="text-[#6366F1] hover:underline">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center text-[#94A3B8]">
                <span>JazzCash Number:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-amber-400">{settings.jazzcashNumber || '03011234567'}</span>
                  <button onClick={() => copyToClipboard(settings.jazzcashNumber || '03011234567')} className="text-[#6366F1] hover:underline">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {copied && <div className="text-[10px] text-emerald-400 text-center">Account number copied to clipboard!</div>}
            </div>

            {depSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
                {depSuccess}
              </div>
            )}

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Amount (PKR / Coins)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Payment Method</label>
                <select
                  value={depositMethod}
                  onChange={(e: any) => setDepositMethod(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                >
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Transaction ID (Trx ID)</label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. 9847192847"
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 py-2.5 bg-[#0B0E14] border border-[#222A3A] text-[#94A3B8] hover:text-[#F8FAFC] rounded-xl text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={depLoading}
                  className="flex-1 py-2.5 bg-[#6366F1] hover:bg-[#4f46e5] text-white rounded-xl text-xs font-medium transition-colors"
                >
                  {depLoading ? 'Submitting...' : 'Submit Deposit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Modal */}
      {activeModal === 'withdraw' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#131822] border border-[#222A3A] rounded-2xl p-6 shadow-2xl relative">
            <h2 className="text-lg font-bold text-[#F8FAFC] mb-2">Withdraw Winning Coins</h2>
            <p className="text-xs text-[#94A3B8] mb-4">Request payout to your Easypaisa, JazzCash, or Bank account.</p>

            {wdError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                {wdError}
              </div>
            )}
            {wdSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
                {wdSuccess}
              </div>
            )}

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Withdrawal Amount (Coins)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Payout Method</label>
                <select
                  value={withdrawMethod}
                  onChange={(e: any) => setWithdrawMethod(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                >
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Account / Mobile Number</label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. 03001234567"
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-1">Account Title / Holder Name</label>
                <input
                  type="text"
                  required
                  value={accountTitle}
                  onChange={(e) => setAccountTitle(e.target.value)}
                  placeholder={user.ign}
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 py-2.5 bg-[#0B0E14] border border-[#222A3A] text-[#94A3B8] hover:text-[#F8FAFC] rounded-xl text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={wdLoading}
                  className="flex-1 py-2.5 bg-[#6366F1] hover:bg-[#4f46e5] text-white rounded-xl text-xs font-medium transition-colors"
                >
                  {wdLoading ? 'Processing...' : 'Request Payout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { User, Settings, Match } from '../types';
import { PlusCircle, Coins, Trophy, Users, MapPin, AlertCircle } from 'lucide-react';

interface CreateRoomViewProps {
  user: User;
  settings: Settings;
  onRoomCreated: (match: Match) => void;
  setActiveTab: (tab: string) => void;
}

export const CreateRoomView: React.FC<CreateRoomViewProps> = ({ user, settings, onRoomCreated, setActiveTab }) => {
  const [title, setTitle] = useState('');
  const [gameMode, setGameMode] = useState<'Lone Wolf' | 'Clash Squad' | 'Battle Royale' | 'Lose to Win'>('Clash Squad');
  const [map, setMap] = useState('Bermuda');
  const [entryFee, setEntryFee] = useState<number>(Math.max(50, settings.minEntryFee || 50));
  const [maxSlots, setMaxSlots] = useState<number>(12);
  const [prizePool, setPrizePool] = useState<number>(1500);
  const [perKillReward, setPerKillReward] = useState<number>(10);
  const [loseToWinReturn, setLoseToWinReturn] = useState<number>(5);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const minFee = settings.minEntryFee || 50;
  const userBalance = (user.depositedCoins || 0) + (user.winningCoins || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (entryFee < minFee) {
      setError(`Minimum entry fee must be at least ${minFee} Coins.`);
      return;
    }

    if (userBalance < entryFee) {
      setError(`Insufficient balance. You need at least ${entryFee} Coins to create this room.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          title: title || `${user.ign}'s Custom ${gameMode} Tournament`,
          gameMode,
          map,
          entryFee,
          prizePool,
          perKillReward,
          maxSlots,
          loseToWinReturn
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create room');

      onRoomCreated(data.match);
      setActiveTab('matches');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 lg:pb-8">
      <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#6366F1]/15 border border-[#6366F1]/30 flex items-center justify-center text-[#6366F1]">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#F8FAFC]">Host Custom Room & Scrim</h1>
            <p className="text-xs text-[#94A3B8]">Create your own Free Fire room, set entry fee (min {minFee} Coins), and invite players.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Tournament / Room Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Daily Pro Clash Squad 1500 PKR"
              className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Game Mode</label>
              <select
                value={gameMode}
                onChange={(e) => setGameMode(e.target.value as any)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
              >
                <option value="Clash Squad">Clash Squad (CS)</option>
                <option value="Lone Wolf">Lone Wolf (1v1 / 2v2)</option>
                <option value="Battle Royale">Battle Royale (BR)</option>
                <option value="Lose to Win">Lose to Win (Consolation)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Map</label>
              <select
                value={map}
                onChange={(e) => setMap(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
              >
                <option value="Bermuda">Bermuda</option>
                <option value="Purgatory">Purgatory</option>
                <option value="Kalahari">Kalahari</option>
                <option value="Alpine">Alpine</option>
                <option value="Nexterra">Nexterra</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Entry Fee (Coins)</label>
              <input
                type="number"
                min={minFee}
                required
                value={entryFee}
                onChange={(e) => setEntryFee(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] tabular-nums"
              />
              <span className="text-[10px] text-[#64748B] mt-1 block">Min {minFee} Coins = 1 PKR</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Prize Pool (Coins)</label>
              <input
                type="number"
                min={0}
                required
                value={prizePool}
                onChange={(e) => setPrizePool(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Max Slots</label>
              <input
                type="number"
                min={2}
                max={48}
                required
                value={maxSlots}
                onChange={(e) => setMaxSlots(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Per-Kill Reward (Coins)</label>
              <input
                type="number"
                min={0}
                value={perKillReward}
                onChange={(e) => setPerKillReward(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Lose to Win Return (Coins)</label>
              <input
                type="number"
                min={0}
                value={loseToWinReturn}
                onChange={(e) => setLoseToWinReturn(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] tabular-nums"
              />
            </div>
          </div>

          <div className="p-4 bg-[#0B0E14] border border-[#222A3A] rounded-xl flex items-center justify-between text-xs">
            <span className="text-[#94A3B8]">Your Wallet Balance:</span>
            <span className="font-bold text-amber-400 tabular-nums">{userBalance} Coins (Rs. {userBalance})</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#6366F1] hover:bg-[#4f46e5] text-white font-medium rounded-xl transition-all shadow-lg shadow-[#6366F1]/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              `Create Room & Lock Stake (${entryFee} Coins)`
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

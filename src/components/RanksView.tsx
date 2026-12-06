import React, { useState, useEffect } from 'react';
import { Trophy, Award, Medal, Crown } from 'lucide-react';

export const RanksView: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (res.ok) {
        setLeaderboard(data.leaderboard || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 lg:pb-8 space-y-6">
      <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#F8FAFC]">IQ Battle Zone Hall of Fame</h1>
            <p className="text-xs text-[#94A3B8]">Top Free Fire players ranked by total coin earnings and tournament victories.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-sm text-[#94A3B8]">Loading leaderboard...</div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-16 text-sm text-[#94A3B8]">No players found.</div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((player, index) => {
              const rank = index + 1;
              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    rank === 1
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : rank === 2
                      ? 'bg-slate-300/10 border-slate-300/30'
                      : rank === 3
                      ? 'bg-amber-700/10 border-amber-700/30'
                      : 'bg-[#0B0E14] border-[#222A3A]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 flex items-center justify-center">
                      {rank === 1 ? (
                        <Crown className="w-6 h-6 text-amber-400" />
                      ) : rank === 2 ? (
                        <Medal className="w-5 h-5 text-slate-300" />
                      ) : rank === 3 ? (
                        <Award className="w-5 h-5 text-amber-600" />
                      ) : (
                        <span className="text-sm font-bold text-[#94A3B8] tabular-nums">#{rank}</span>
                      )}
                    </div>

                    <img
                      src={player.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                      alt={player.ign}
                      className="w-10 h-10 rounded-xl object-cover border border-[#222A3A]"
                    />

                    <div>
                      <div className="text-sm font-bold text-[#F8FAFC]">{player.ign}</div>
                      <div className="text-[10px] text-[#94A3B8]">UID: {player.uid}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-extrabold text-amber-400 tabular-nums">
                      {player.totalCoins} <span className="text-xs font-normal text-[#94A3B8]">Coins</span>
                    </div>
                    <div className="text-[10px] text-[#14B8A6] tabular-nums">Winning: {player.winningCoins} Coins</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Match, User, Settings } from '../types';
import { Trophy, Users, MapPin, Coins, Clock, CheckCircle, AlertCircle, Key, ChevronRight } from 'lucide-react';

interface MatchesViewProps {
  matches: Match[];
  user: User;
  settings: Settings;
  onJoinMatch: (matchId: string) => void;
  onSelectMatch: (match: Match) => void;
}

export const MatchesView: React.FC<MatchesViewProps> = ({ matches, user, settings, onJoinMatch, onSelectMatch }) => {
  const [filterMode, setFilterMode] = useState<string>('All');

  const filteredMatches = matches.filter(m => {
    if (filterMode === 'All') return true;
    return m.gameMode === filterMode;
  });

  const modes = ['All', 'Clash Squad', 'Lone Wolf', 'Battle Royale', 'Lose to Win'];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Hero Announcement Banner */}
      <div className="bg-gradient-to-r from-[#131822] via-[#1a2130] to-[#131822] border border-[#222A3A] rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#6366F1]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/15 border border-[#6366F1]/30 text-[#6366F1] text-xs font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#6366F1] animate-pulse" />
            IQ Battle Zone Official Tournaments
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC] mb-2">
            Compete, Win & Withdraw Instantly
          </h1>
          <p className="text-sm text-[#94A3B8] leading-relaxed mb-4">
            {settings.bannerText || 'Join Free Fire daily custom rooms, Clash Squad tournaments, and Lone Wolf 1v1 showdowns. Minimum entry fee 50 Coins. 1 Coin = 1 PKR.'}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {modes.map(mode => (
          <button
            key={mode}
            onClick={() => setFilterMode(mode)}
            className={`px-4 py-2 text-xs font-medium rounded-xl whitespace-nowrap transition-colors border ${
              filterMode === mode
                ? 'bg-[#6366F1] text-white border-[#6366F1] shadow-lg shadow-[#6366F1]/20'
                : 'bg-[#131822] text-[#94A3B8] border-[#222A3A] hover:border-[#6366F1]/50 hover:text-[#F8FAFC]'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="text-center py-16 bg-[#131822] border border-[#222A3A] rounded-2xl">
          <p className="text-sm text-[#94A3B8]">No matches found for {filterMode}.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMatches.map(match => {
            const isJoined = match.joinedPlayers.includes(user.id);
            const isFull = match.joinedPlayers.length >= match.maxSlots;

            return (
              <div
                key={match.id}
                className="bg-[#131822] border border-[#222A3A] hover:border-[#6366F1]/40 rounded-2xl p-5 transition-all flex flex-col justify-between shadow-lg group relative overflow-hidden"
              >
                {/* Top Status & Mode */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-[#222A3A] text-[#6366F1]">
                      {match.gameMode}
                    </span>
                    <span className={`text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 ${
                      match.status === 'Live'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                        : match.status === 'Upcoming'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${match.status === 'Live' ? 'bg-red-400 animate-ping' : match.status === 'Upcoming' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                      {match.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#F8FAFC] mb-2 group-hover:text-[#6366F1] transition-colors line-clamp-1">
                    {match.title}
                  </h3>

                  {/* Match Stats Grid */}
                  <div className="grid grid-cols-2 gap-2.5 my-4 bg-[#0B0E14] p-3 rounded-xl border border-[#222A3A]">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                        <Trophy className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-[10px] text-[#94A3B8]">Prize Pool</div>
                        <div className="text-xs font-bold text-amber-400 tabular-nums">{match.prizePool} Coins</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#6366F1]/10 flex items-center justify-center text-[#6366F1]">
                        <Coins className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-[10px] text-[#94A3B8]">Entry Fee</div>
                        <div className="text-xs font-bold text-[#F8FAFC] tabular-nums">{match.entryFee} Coins</div>
                      </div>
                    </div>
                  </div>

                  {/* Details metadata */}
                  <div className="space-y-1.5 text-xs text-[#94A3B8] mb-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#64748B]" /> Map
                      </span>
                      <span className="font-medium text-[#F8FAFC]">{match.map}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#64748B]" /> Slots Filled
                      </span>
                      <span className="font-medium text-[#F8FAFC] tabular-nums">
                        {match.joinedPlayers.length} / {match.maxSlots}
                      </span>
                    </div>

                    {match.perKillReward > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Per Kill Reward</span>
                        <span className="font-medium text-emerald-400 tabular-nums">+{match.perKillReward} Coins/kill</span>
                      </div>
                    )}

                    {match.loseToWinReturn > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Lose to Win Return</span>
                        <span className="font-medium text-indigo-400 tabular-nums">+{match.loseToWinReturn} Coins</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-3 border-t border-[#222A3A]">
                  {isJoined ? (
                    <button
                      onClick={() => onSelectMatch(match)}
                      className="w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Joined • View Room ID & Pass
                    </button>
                  ) : isFull ? (
                    <button
                      disabled
                      className="w-full py-2.5 bg-[#0B0E14] text-[#64748B] border border-[#222A3A] rounded-xl font-medium text-xs cursor-not-allowed"
                    >
                      Match Full
                    </button>
                  ) : (
                    <button
                      onClick={() => onJoinMatch(match.id)}
                      className="w-full py-2.5 bg-[#6366F1] hover:bg-[#4f46e5] text-white font-medium text-xs rounded-xl shadow-lg shadow-[#6366F1]/20 transition-all flex items-center justify-center gap-2"
                    >
                      Quick Join ({match.entryFee} Coins)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

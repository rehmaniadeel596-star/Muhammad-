import React from 'react';
import { Gamepad2, Wallet, Shield, LogOut, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout, activeTab, setActiveTab }) => {
  const totalCoins = (user.depositedCoins || 0) + (user.winningCoins || 0);

  return (
    <header className="sticky top-0 z-40 bg-[#0B0E14]/90 backdrop-blur-md border-b border-[#222A3A] px-4 sm:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-blue-900/30 border border-blue-500/30">
            <img src="/assets/aistudio/1796549502468_aa7940d3.jpg" alt="IQ Battle Zone Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC]">
              IQ BATTLE ZONE
            </span>
            <div className="flex items-center gap-2 text-[10px] text-[#94A3B8]">
              <span>Free Fire Esports</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#14B8A6] font-medium">1 Coin = 1 PKR</span>
            </div>
          </div>
        </div>

        {/* Center Nav for Desktop */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#131822] p-1 border border-[#222A3A] rounded-xl">
          <button
            onClick={() => setActiveTab('matches')}
            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${activeTab === 'matches' ? 'bg-[#6366F1] text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
          >
            Matches
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${activeTab === 'create' ? 'bg-[#6366F1] text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
          >
            Create Room
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${activeTab === 'wallet' ? 'bg-[#6366F1] text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
          >
            Wallet
          </button>
          <button
            onClick={() => setActiveTab('ranks')}
            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${activeTab === 'ranks' ? 'bg-[#6366F1] text-white shadow-sm' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
          >
            Leaderboard
          </button>
          {user.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'admin' ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm' : 'text-amber-400 hover:text-amber-300'}`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin Panel
            </button>
          )}
        </nav>

        {/* Right Zone: Wallet pill & Profile */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('wallet')}
            className="flex items-center gap-2 bg-[#131822] hover:bg-[#1a2130] border border-[#222A3A] px-3.5 py-2 rounded-xl transition-colors group"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center font-black text-amber-400 text-[10px] tracking-tighter">
              IQ
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-amber-400 tabular-nums">
                {totalCoins} <span className="text-[10px] text-[#94A3B8] font-normal">Coins</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 bg-[#131822] hover:bg-[#1a2130] border border-[#222A3A] p-1.5 pr-3 rounded-xl transition-colors"
          >
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={user.ign}
              className="w-7 h-7 rounded-lg object-cover border border-[#222A3A]"
            />
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-[#F8FAFC] truncate max-w-[100px]">{user.ign}</div>
              <div className="text-[10px] text-[#94A3B8]">UID: {user.uid}</div>
            </div>
          </button>

          <button
            onClick={onLogout}
            title="Sign Out"
            className="p-2 bg-[#131822] hover:bg-red-500/10 hover:text-red-400 border border-[#222A3A] rounded-xl text-[#94A3B8] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

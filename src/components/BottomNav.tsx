import React from 'react';
import { Gamepad2, PlusCircle, Wallet, Trophy, User as UserIcon, Shield } from 'lucide-react';
import { User } from '../types';

interface BottomNavProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ user, activeTab, setActiveTab }) => {
  return (
    <nav aria-label="Mobile Navigation" className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F141E]/95 backdrop-blur-md border-t border-[#222A3A] px-2 py-2">
      <div className="flex items-center justify-around">
        <button
          onClick={() => setActiveTab('matches')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'matches' ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
        >
          <Gamepad2 className="w-5 h-5" />
          <span className="text-[10px] font-medium">Matches</span>
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'create' ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
        >
          <PlusCircle className="w-5 h-5" />
          <span className="text-[10px] font-medium">Create</span>
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'wallet' ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px] font-medium">Wallet</span>
        </button>

        <button
          onClick={() => setActiveTab('ranks')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'ranks' ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
        >
          <Trophy className="w-5 h-5" />
          <span className="text-[10px] font-medium">Ranks</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'profile' ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'}`}
        >
          <UserIcon className="w-5 h-5" />
          <span className="text-[10px] font-medium">Profile</span>
        </button>

        {user.role === 'admin' && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'admin' ? 'text-amber-400 font-bold' : 'text-amber-500/80 hover:text-amber-400'}`}
          >
            <Shield className="w-5 h-5" />
            <span className="text-[10px] font-medium">Admin</span>
          </button>
        )}
      </div>
    </nav>
  );
};

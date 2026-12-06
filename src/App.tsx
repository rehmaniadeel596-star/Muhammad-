import React, { useState, useEffect } from 'react';
import { User, Match, Settings } from './types';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { AuthModal } from './components/AuthModal';
import { MatchesView } from './components/MatchesView';
import { CreateRoomView } from './components/CreateRoomView';
import { WalletView } from './components/WalletView';
import { RanksView } from './components/RanksView';
import { ProfileView } from './components/ProfileView';
import { AdminView } from './components/AdminView';
import { MatchDetailModal } from './components/MatchDetailModal';
import { Lock, Shield, Key } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('iq_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [matches, setMatches] = useState<Match[]>([]);
  const [settings, setSettings] = useState<Settings>({
    minEntryFee: 50,
    coinToPkrRate: 1,
    paymentAccountTitle: 'Muhammad Irfan',
    easypaisaNumber: '03001234567',
    jazzcashNumber: '03011234567',
    bankDetails: 'Meezan Bank - 1234567890',
    bannerText: 'Welcome to IQ Battle Zone! Free Fire Daily Tournaments & Custom Rooms.',
    webLockEnabled: false,
    webLockPin: '1234'
  });
  const [activeTab, setActiveTab] = useState<string>('matches');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  // Web Lock State
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('iq_unlocked') === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch('/api/matches');
      const data = await res.json();
      if (res.ok) {
        setMatches(data.matches || []);
        if (data.settings) setSettings(data.settings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === (settings.webLockPin || '1234')) {
      setUnlocked(true);
      sessionStorage.setItem('iq_unlocked', 'true');
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('iq_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('iq_user');
  };

  const handleUserUpdated = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('iq_user', JSON.stringify(updatedUser));
  };

  const handleJoinMatch = async (matchId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/matches/${matchId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user);
      localStorage.setItem('iq_user', JSON.stringify(data.user));
      fetchMatches();
      alert('Successfully joined match!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // If Web Lock is enabled and not unlocked in this session
  if (settings.webLockEnabled && !unlocked) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0E14] p-4">
        <div className="w-full max-w-md bg-[#131822] border border-[#222A3A] rounded-2xl shadow-2xl p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-[#6366F1] to-transparent" />

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#6366F1]/10 border border-[#6366F1]/30 text-[#6366F1] mb-4 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <h1 className="text-xl font-bold text-[#F8FAFC] mb-1">IQ Battle Zone Web Lock</h1>
          <p className="text-xs text-[#94A3B8] mb-6">Enter security PIN to access the application.</p>

          {pinError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
              Incorrect PIN. Please try again (Default PIN: 1234).
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type="password"
                maxLength={8}
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (e.g. 1234)"
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-3 pl-10 text-center text-lg tracking-widest text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#6366F1] hover:bg-[#4f46e5] text-white font-medium rounded-xl transition-all shadow-lg shadow-[#6366F1]/20 text-xs"
            >
              Unlock Application
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthModal onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F8FAFC] flex flex-col selection:bg-[#6366F1] selection:text-white">
      <Navbar user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6">
        {activeTab === 'matches' && (
          <MatchesView
            matches={matches}
            user={user}
            settings={settings}
            onJoinMatch={handleJoinMatch}
            onSelectMatch={(match) => setSelectedMatch(match)}
          />
        )}

        {activeTab === 'create' && (
          <CreateRoomView
            user={user}
            settings={settings}
            onRoomCreated={() => fetchMatches()}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            user={user}
            settings={settings}
            onUserUpdated={handleUserUpdated}
          />
        )}

        {activeTab === 'ranks' && <RanksView />}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            onUserUpdated={handleUserUpdated}
            onLogout={handleLogout}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'admin' && <AdminView currentUser={user} />}
      </main>

      <BottomNav user={user} activeTab={activeTab} setActiveTab={setActiveTab} />

      {selectedMatch && (
        <MatchDetailModal
          match={selectedMatch}
          user={user}
          onClose={() => setSelectedMatch(null)}
          onRefreshMatch={() => {
            fetchMatches();
            setSelectedMatch(null);
          }}
        />
      )}
    </div>
  );
}

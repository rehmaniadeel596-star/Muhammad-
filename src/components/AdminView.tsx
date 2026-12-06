import React, { useState, useEffect } from 'react';
import { User, Match, Deposit, Withdrawal, Settings } from '../types';
import { Shield, Users, Trophy, Wallet, CheckCircle, XCircle, AlertCircle, PlusCircle, Settings as SettingsIcon, Ban, Check, DollarSign } from 'lucide-react';

interface AdminViewProps {
  currentUser: User;
}

export const AdminView: React.FC<AdminViewProps> = ({ currentUser }) => {
  const [adminData, setAdminData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'deposits' | 'withdrawals' | 'tournaments' | 'users' | 'settings'>('overview');

  // New Tournament Form State
  const [newTitle, setNewTitle] = useState('');
  const [newMode, setNewMode] = useState('Clash Squad');
  const [newMap, setNewMap] = useState('Bermuda');
  const [newFee, setNewFee] = useState(50);
  const [newPrize, setNewPrize] = useState(1500);
  const [newSlots, setNewSlots] = useState(12);

  // Settings State
  const [minFee, setMinFee] = useState(50);
  const [accountTitle, setAccountTitle] = useState('');
  const [easypaisaNum, setEasypaisaNum] = useState('');
  const [jazzcashNum, setJazzcashNum] = useState('');
  const [bannerText, setBannerText] = useState('');
  const [webLockEnabled, setWebLockEnabled] = useState(false);
  const [webLockPin, setWebLockPin] = useState('1234');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin/data');
      const data = await res.json();
      if (res.ok) {
        setAdminData(data);
        setMinFee(data.settings.minEntryFee || 50);
        setAccountTitle(data.settings.paymentAccountTitle || '');
        setEasypaisaNum(data.settings.easypaisaNumber || '');
        setJazzcashNum(data.settings.jazzcashNumber || '');
        setBannerText(data.settings.bannerText || '');
        setWebLockEnabled(Boolean(data.settings.webLockEnabled));
        setWebLockPin(data.settings.webLockPin || '1234');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDepositAction = async (id: string, action: 'Approve' | 'Reject') => {
    try {
      const res = await fetch(`/api/admin/deposits/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminNote: `${action} by Admin` })
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleWithdrawalAction = async (id: string, action: 'Approve' | 'Reject') => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminNote: `${action} by Admin` })
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          gameMode: newMode,
          map: newMap,
          entryFee: newFee,
          prizePool: newPrize,
          maxSlots: newSlots
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert('Official tournament created successfully!');
      setNewTitle('');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUserCoinAction = async (userId: string, type: 'add' | 'deduct') => {
    const amtStr = prompt(`Enter coin amount to ${type === 'add' ? 'grant' : 'deduct'}:`, '500');
    if (!amtStr) return;
    const amount = Number(amtStr);
    if (isNaN(amount) || amount <= 0) return;

    try {
      const res = await fetch(`/api/admin/users/${userId}/coins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, type, note: `Admin manual ${type}` })
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBan = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minEntryFee: minFee,
          paymentAccountTitle: accountTitle,
          easypaisaNumber: easypaisaNum,
          jazzcashNumber: jazzcashNum,
          bannerText,
          webLockEnabled,
          webLockPin
        })
      });
      if (res.ok) alert('Settings updated successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto text-center py-24 bg-[#131822] border border-[#222A3A] rounded-2xl p-8">
        <Shield className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#F8FAFC] mb-2">Access Denied</h2>
        <p className="text-xs text-[#94A3B8]">You do not have administrator privileges to view this control panel.</p>
      </div>
    );
  }

  if (loading || !adminData) {
    return <div className="text-center py-24 text-sm text-[#94A3B8]">Loading Admin Control Panel...</div>;
  }

  const { stats, users, matches, deposits, withdrawals, disputes } = adminData;

  return (
    <div className="max-w-7xl mx-auto pb-20 lg:pb-8 space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-amber-500/15 via-[#131822] to-[#131822] border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" /> Strict Owner Control Panel
          </div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">IQ Battle Zone Administration</h1>
          <p className="text-xs text-[#94A3B8] mt-1">Manage deposits, withdrawals, tournaments, user wallets, and app settings.</p>
        </div>

        {/* Subnav Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {['overview', 'deposits', 'withdrawals', 'tournaments', 'users', 'settings'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab as any)}
              className={`px-3.5 py-2 text-xs font-medium rounded-xl capitalize transition-colors whitespace-nowrap ${
                activeSubTab === tab
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-[#0B0E14] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#222A3A]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-[#131822] border border-[#222A3A] p-5 rounded-2xl">
              <div className="text-xs text-[#94A3B8] mb-1">Total Players</div>
              <div className="text-2xl font-bold text-[#F8FAFC] tabular-nums">{stats.totalUsers}</div>
            </div>
            <div className="bg-[#131822] border border-[#222A3A] p-5 rounded-2xl">
              <div className="text-xs text-[#94A3B8] mb-1">Active Matches</div>
              <div className="text-2xl font-bold text-[#14B8A6] tabular-nums">{stats.activeMatches}</div>
            </div>
            <div className="bg-[#131822] border border-[#222A3A] p-5 rounded-2xl">
              <div className="text-xs text-[#94A3B8] mb-1">Coins in Circulation</div>
              <div className="text-2xl font-bold text-amber-400 tabular-nums">{stats.totalCoins}</div>
            </div>
            <div className="bg-[#131822] border border-[#222A3A] p-5 rounded-2xl">
              <div className="text-xs text-[#94A3B8] mb-1">Pending Deposits</div>
              <div className="text-2xl font-bold text-indigo-400 tabular-nums">{stats.pendingDeposits}</div>
            </div>
            <div className="bg-[#131822] border border-[#222A3A] p-5 rounded-2xl">
              <div className="text-xs text-[#94A3B8] mb-1">Pending Withdrawals</div>
              <div className="text-2xl font-bold text-red-400 tabular-nums">{stats.pendingWithdrawals}</div>
            </div>
          </div>

          {/* Recent Disputes / Reports */}
          <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6">
            <h3 className="text-base font-bold text-[#F8FAFC] mb-4">Player Support & Dispute Tickets</h3>
            {disputes.length === 0 ? (
              <div className="text-xs text-[#94A3B8]">No active disputes or tickets.</div>
            ) : (
              <div className="space-y-3">
                {disputes.map((d: any) => (
                  <div key={d.id} className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#F8FAFC]">{d.userIgn} (Match ID: {d.matchId})</div>
                      <p className="text-xs text-[#94A3B8] mt-1">{d.issueDescription}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/30">
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DEPOSITS TAB */}
      {activeSubTab === 'deposits' && (
        <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6">
          <h3 className="text-base font-bold text-[#F8FAFC] mb-4">Deposit Verification Queue</h3>
          {deposits.length === 0 ? (
            <div className="text-xs text-[#94A3B8]">No deposit requests.</div>
          ) : (
            <div className="space-y-3">
              {deposits.map((dep: any) => (
                <div key={dep.id} className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F8FAFC]">{dep.userIgn}</span>
                      <span className="text-xs font-medium text-amber-400 tabular-nums">+{dep.amount} Coins</span>
                      <span className="text-xs text-[#64748B]">via {dep.method}</span>
                    </div>
                    <div className="text-xs text-[#94A3B8] mt-1 font-mono">Trx ID: {dep.trxId} • {new Date(dep.createdAt).toLocaleString()}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    {dep.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => handleDepositAction(dep.id, 'Approve')}
                          className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleDepositAction(dep.id, 'Reject')}
                          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    ) : (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                        dep.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {dep.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WITHDRAWALS TAB */}
      {activeSubTab === 'withdrawals' && (
        <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6">
          <h3 className="text-base font-bold text-[#F8FAFC] mb-4">Withdrawal Payout Queue</h3>
          {withdrawals.length === 0 ? (
            <div className="text-xs text-[#94A3B8]">No withdrawal requests.</div>
          ) : (
            <div className="space-y-3">
              {withdrawals.map((wd: any) => (
                <div key={wd.id} className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F8FAFC]">{wd.userIgn}</span>
                      <span className="text-xs font-medium text-red-400 tabular-nums">-{wd.amount} Coins</span>
                      <span className="text-xs text-[#64748B]">via {wd.method}</span>
                    </div>
                    <div className="text-xs text-[#94A3B8] mt-1 font-mono">
                      Acct: {wd.accountNumber} ({wd.accountTitle}) • {new Date(wd.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {wd.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => handleWithdrawalAction(wd.id, 'Approve')}
                          className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" /> Mark Paid
                        </button>
                        <button
                          onClick={() => handleWithdrawalAction(wd.id, 'Reject')}
                          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject & Refund
                        </button>
                      </>
                    ) : (
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                        wd.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {wd.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TOURNAMENTS TAB */}
      {activeSubTab === 'tournaments' && (
        <div className="space-y-6">
          <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6">
            <h3 className="text-base font-bold text-[#F8FAFC] mb-4">Create Official Tournament Match</h3>
            <form onSubmit={handleCreateTournament} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Free Fire Pro Scrims"
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Game Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    <option value="Clash Squad">Clash Squad</option>
                    <option value="Lone Wolf">Lone Wolf</option>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Lose to Win">Lose to Win</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Map</label>
                  <input
                    type="text"
                    value={newMap}
                    onChange={(e) => setNewMap(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Entry Fee</label>
                  <input
                    type="number"
                    min={50}
                    value={newFee}
                    onChange={(e) => setNewFee(Number(e.target.value))}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Prize Pool</label>
                  <input
                    type="number"
                    value={newPrize}
                    onChange={(e) => setNewPrize(Number(e.target.value))}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Max Slots</label>
                  <input
                    type="number"
                    value={newSlots}
                    onChange={(e) => setNewSlots(Number(e.target.value))}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-6 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" /> Launch Tournament
              </button>
            </form>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeSubTab === 'users' && (
        <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6">
          <h3 className="text-base font-bold text-[#F8FAFC] mb-4">Player Management & Coin Control</h3>
          <div className="space-y-3">
            {users.map((u: any) => (
              <div key={u.id} className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={u.avatar} alt={u.ign} className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F8FAFC]">{u.ign}</span>
                      {u.role === 'admin' && <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded">Admin</span>}
                      {u.banned && <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded">Banned</span>}
                    </div>
                    <div className="text-xs text-[#94A3B8]">UID: {u.uid} • {u.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right mr-2">
                    <div className="text-xs font-bold text-amber-400 tabular-nums">{(u.depositedCoins || 0) + (u.winningCoins || 0)} Coins</div>
                  </div>
                  <button
                    onClick={() => handleUserCoinAction(u.id, 'add')}
                    className="px-3 py-1.5 bg-[#6366F1]/20 hover:bg-[#6366F1]/30 text-[#6366F1] border border-[#6366F1]/30 rounded-xl text-xs font-medium"
                  >
                    + Grant Coins
                  </button>
                  <button
                    onClick={() => handleToggleBan(u.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                      u.banned ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}
                  >
                    {u.banned ? 'Unban' : 'Ban'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeSubTab === 'settings' && (
        <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6 max-w-xl">
          <h3 className="text-base font-bold text-[#F8FAFC] mb-4">IQ Battle Zone Platform Settings</h3>
          <form onSubmit={handleUpdateSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">Minimum Entry Fee (Coins)</label>
              <input
                type="number"
                value={minFee}
                onChange={(e) => setMinFee(Number(e.target.value))}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">Payment Account Title</label>
              <input
                type="text"
                value={accountTitle}
                onChange={(e) => setAccountTitle(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">Easypaisa Number</label>
              <input
                type="text"
                value={easypaisaNum}
                onChange={(e) => setEasypaisaNum(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">JazzCash Number</label>
              <input
                type="text"
                value={jazzcashNum}
                onChange={(e) => setJazzcashNum(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-1">Banner Announcement Text</label>
              <textarea
                rows={3}
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl p-3.5 text-sm text-[#F8FAFC]"
              />
            </div>

            <div className="p-4 bg-[#0B0E14] border border-[#222A3A] rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#F8FAFC]">Web Lock Protection</div>
                  <div className="text-[10px] text-[#94A3B8]">Require a PIN code to access the entire web application</div>
                </div>
                <input
                  type="checkbox"
                  checked={webLockEnabled}
                  onChange={(e) => setWebLockEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#6366F1]"
                />
              </div>

              {webLockEnabled && (
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1">Web Lock PIN Code</label>
                  <input
                    type="text"
                    value={webLockPin}
                    onChange={(e) => setWebLockPin(e.target.value)}
                    placeholder="e.g. 1234"
                    className="w-full bg-[#131822] border border-[#222A3A] rounded-xl px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-colors"
            >
              Save Configuration
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

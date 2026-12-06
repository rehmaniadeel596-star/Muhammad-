import React, { useState } from 'react';
import { User } from '../types';
import { User as UserIcon, Shield, LogOut, CheckCircle, Save, Gamepad2 } from 'lucide-react';

interface ProfileViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
  setActiveTab: (tab: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUserUpdated, onLogout, setActiveTab }) => {
  const [ign, setIgn] = useState(user.ign);
  const [uid, setUid] = useState(user.uid);
  const [avatar, setAvatar] = useState(user.avatar);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150'
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ign, uid, avatar })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onUserUpdated(data.user);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 lg:pb-8 space-y-6">
      <div className="bg-[#131822] border border-[#222A3A] rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#222A3A]">
          <img
            src={avatar}
            alt={ign}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#6366F1]"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#F8FAFC]">{ign}</h1>
              {user.role === 'admin' && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-semibold border border-amber-500/30">
                  Admin
                </span>
              )}
            </div>
            <div className="text-xs text-[#94A3B8] mt-0.5">Free Fire UID: {uid}</div>
            <div className="text-xs text-[#14B8A6] mt-1">{user.email}</div>
          </div>
        </div>

        {success && (
          <div className="mb-6 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Free Fire In-Game Name (IGN)</label>
            <input
              type="text"
              required
              value={ign}
              onChange={(e) => setIgn(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">Free Fire UID</label>
            <input
              type="text"
              required
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-2">Select Avatar</label>
            <div className="grid grid-cols-4 gap-3">
              {avatars.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAvatar(url)}
                  className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                    avatar === url ? 'border-[#6366F1] scale-105' : 'border-[#222A3A] opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="avatar option" className="w-full h-16 object-cover" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 bg-[#6366F1] hover:bg-[#4f46e5] text-white font-medium rounded-xl transition-all shadow-lg shadow-[#6366F1]/20 flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>

        {user.role === 'admin' && (
          <div className="mt-6 pt-6 border-t border-[#222A3A]">
            <button
              onClick={() => setActiveTab('admin')}
              className="w-full py-3.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4" /> Open Admin Control Panel
            </button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-[#222A3A]">
          <button
            onClick={onLogout}
            className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-medium rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

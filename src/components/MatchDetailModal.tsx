import React, { useState } from 'react';
import { Match, User } from '../types';
import { Key, X, AlertCircle, CheckCircle, Send, Copy } from 'lucide-react';

interface MatchDetailModalProps {
  match: Match;
  user: User;
  onClose: () => void;
  onRefreshMatch: () => void;
}

export const MatchDetailModal: React.FC<MatchDetailModalProps> = ({ match, user, onClose, onRefreshMatch }) => {
  const [issueDescription, setIssueDescription] = useState('');
  const [disputeSuccess, setDisputeSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const isJoined = match.joinedPlayers.includes(user.id);
  const isAdmin = user.role === 'admin';

  // State for updating room credentials if admin
  const [roomId, setRoomId] = useState(match.roomId || '');
  const [roomPass, setRoomPass] = useState(match.roomPass || '');
  const [status, setStatus] = useState(match.status);
  const [winnerId, setWinnerId] = useState(match.winnerId || '');

  const handleUpdateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/matches/${match.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, roomPass, status, winnerId: winnerId || null })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert('Match updated successfully!');
      onRefreshMatch();
      onClose();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/matches/${match.id}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, issueDescription })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setDisputeSuccess('Dispute / Ticket submitted to admin successfully.');
      setIssueDescription('');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = () => {
    navigator.clipboard.writeText(`Room ID: ${match.roomId || 'Pending'}\nPassword: ${match.roomPass || 'Pending'}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#131822] border border-[#222A3A] rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#94A3B8] hover:text-[#F8FAFC] rounded-xl bg-[#0B0E14] border border-[#222A3A]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-[#0B0E14] border border-[#222A3A] text-[#6366F1]">
            {match.gameMode} • {match.map}
          </span>
          <h2 className="text-xl font-bold text-[#F8FAFC] mt-2">{match.title}</h2>
          <div className="text-xs text-[#94A3B8] mt-1">Status: <span className="text-[#14B8A6] font-medium">{match.status}</span></div>
        </div>

        {/* Room Credentials Section */}
        <div className="bg-[#0B0E14] border border-[#222A3A] p-4 rounded-xl mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#F8FAFC] flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-400" /> Custom Room Credentials
            </span>
            {match.roomId && (
              <button onClick={copyCredentials} className="text-xs text-[#6366F1] flex items-center gap-1 hover:underline">
                <Copy className="w-3.5 h-3.5" /> {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>

          {isJoined || isAdmin ? (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-[#222A3A]">
                <span className="text-[#94A3B8]">Room ID:</span>
                <span className="font-mono font-bold text-amber-400 text-sm">{match.roomId || 'Pending (10 mins before start)'}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[#94A3B8]">Password:</span>
                <span className="font-mono font-bold text-amber-400 text-sm">{match.roomPass || 'Pending (10 mins before start)'}</span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#94A3B8] text-center py-3">
              Join this match to unlock Room ID & Password.
            </div>
          )}
        </div>

        {/* Admin Controls for this match */}
        {isAdmin && (
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl mb-6 space-y-4">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Admin Room & Winner Controls</div>
            <form onSubmit={handleUpdateMatch} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Room ID</label>
                  <input
                    type="text"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-lg px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Room Password</label>
                  <input
                    type="text"
                    value={roomPass}
                    onChange={(e) => setRoomPass(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-lg px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-lg px-3 py-2 text-xs text-[#F8FAFC]"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Live">Live</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Winner (User ID)</label>
                  <input
                    type="text"
                    value={winnerId}
                    onChange={(e) => setWinnerId(e.target.value)}
                    placeholder="usr_..."
                    className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-lg px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-colors"
              >
                Update Room & Distribute Prizes
              </button>
            </form>
          </div>
        )}

        {/* Dispute / Fair Play Support */}
        {isJoined && (
          <div className="border-t border-[#222A3A] pt-5">
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-2">Report Score Issue / Fair Play Dispute</h3>
            {disputeSuccess ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
                {disputeSuccess}
              </div>
            ) : (
              <form onSubmit={handleDisputeSubmit} className="space-y-3">
                <textarea
                  required
                  rows={2}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Describe scoring issue, rule violation, or hacker evidence..."
                  className="w-full bg-[#0B0E14] border border-[#222A3A] rounded-xl p-3 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-[#131822] hover:bg-[#222A3A] text-[#F8FAFC] border border-[#222A3A] rounded-xl text-xs font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Dispute Ticket
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

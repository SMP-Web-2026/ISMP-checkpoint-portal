import React, { useState, useRef } from 'react';
import { Mentee, MenteeNote } from '../types';
import { MentorSafeMeetLog } from '../api/mentor';
import { CreateMeetInput } from '../api/meets';

interface MeetEditModalProps {
  meet: MentorSafeMeetLog;
  meetNumber: number;
  mentees: Mentee[];
  onClose: () => void;
  onSave: (meetId: string, updates: Partial<CreateMeetInput>) => Promise<void>;
}

export const MeetEditModal: React.FC<MeetEditModalProps> = ({
  meet,
  meetNumber,
  mentees,
  onClose,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selfieUrl, setSelfieUrl] = useState<string>(meet.selfieUrl);
  const [summary, setSummary] = useState<string>(meet.summary);
  const [attendedIds, setAttendedIds] = useState<string[]>(meet.attendedMenteeIds);
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    meet.menteeNotes?.forEach((n) => {
      initial[n.menteeId] = n.note;
    });
    return initial;
  });

  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const menteeMap = new Map(mentees.map((m) => [m.id, m.name]));

  const toggleMentee = (id: string) => {
    setAttendedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setError(null);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelfieUrl(event.target?.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (attendedIds.length === 0) {
      setError('Please select at least one mentee who attended.');
      return;
    }
    if (!summary.trim()) {
      setError('Please enter a meet summary.');
      return;
    }

    setSaving(true);
    setError(null);

    const menteeNotes: MenteeNote[] = attendedIds
      .filter((id) => notesMap[id] && notesMap[id].trim() !== '')
      .map((id) => ({
        menteeId: id,
        note: notesMap[id].trim(),
      }));

    try {
      await onSave(meet.id, {
        selfieUrl,
        summary: summary.trim(),
        attendedMenteeIds: attendedIds,
        menteeNotes,
      });
    } catch {
      setError('Failed to save changes. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-5 backdrop-blur-2xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-smp-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-smp-border shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-smp-navy text-white flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold">
              Meet #{meetNumber} Details &amp; Edit
            </h3>
            <p className="text-[11px] text-amber-200/90">
              Logged on {meet.date} &bull; {attendedIds.length} of {mentees.length} mentees present
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg font-bold transition-colors cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          {/* 1. Full-Resolution Selfie & Replace Option */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-smp-navy uppercase tracking-wider">
                Meet Selfie Proof
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-smp-brown hover:underline cursor-pointer"
              >
                Replace Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>
            {selfieUrl && (
              <div className="rounded-2xl overflow-hidden border border-smp-border bg-amber-50/30">
                <img
                  src={selfieUrl}
                  alt="Meet selfie"
                  className="w-full max-h-64 object-contain mx-auto"
                />
              </div>
            )}
          </div>

          {/* 2. Overall Summary */}
          <div>
            <label className="block text-xs font-bold text-smp-navy uppercase tracking-wider mb-1.5">
              Overall Meet Summary *
            </label>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full p-3 rounded-xl border border-smp-border bg-white text-xs sm:text-sm text-smp-text focus:outline-none focus:ring-2 focus:ring-smp-navy leading-relaxed"
              required
            />
          </div>

          {/* 3. Attendance Checkboxes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-smp-navy uppercase tracking-wider">
                Attendance ({attendedIds.length}/{mentees.length})
              </span>
              <span className="text-[11px] text-smp-muted">Tap to toggle</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {mentees.map((m) => {
                const isPresent = attendedIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMentee(m.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isPresent
                        ? 'bg-amber-100/70 border-smp-navy/40'
                        : 'bg-white border-smp-border hover:bg-amber-50/30'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-smp-navy truncate">{m.name}</div>
                      {m.rollNumber && (
                        <div className="text-[10px] text-smp-muted">{m.rollNumber}</div>
                      )}
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isPresent
                          ? 'bg-smp-navy text-white'
                          : 'border border-smp-border bg-white text-transparent'
                      }`}
                    >
                      &#10003;
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Per-Mentee Notes */}
          {attendedIds.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-smp-border">
              <span className="text-xs font-bold text-smp-navy uppercase tracking-wider block">
                Per-Mentee Notes (Optional)
              </span>
              <div className="space-y-2">
                {attendedIds.map((id) => (
                  <div key={id} className="p-2.5 bg-amber-50/20 rounded-xl border border-smp-border/80">
                    <span className="text-xs font-bold text-smp-brown block mb-1">
                      {menteeMap.get(id) || id}:
                    </span>
                    <input
                      type="text"
                      placeholder="Add or update note for this mentee..."
                      value={notesMap[id] || ''}
                      onChange={(e) =>
                        setNotesMap((prev) => ({ ...prev, [id]: e.target.value }))
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-smp-border bg-white focus:outline-none focus:ring-2 focus:ring-smp-navy text-smp-text"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-smp-border flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-smp-muted hover:text-smp-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-smp-navy hover:bg-smp-navy-hover text-white text-xs sm:text-sm font-semibold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

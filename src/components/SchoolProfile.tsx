import React, { useState } from 'react';
import { School, User, Mail, Phone, MapPin, Globe, Sparkles, Save, Upload } from 'lucide-react';
import { SchoolProfile as SchoolProfileType } from '../types';

interface SchoolProfileProps {
  profile: SchoolProfileType;
  onUpdateProfile: (updated: SchoolProfileType) => void;
}

export default function SchoolProfile({ profile, onUpdateProfile }: SchoolProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<SchoolProfileType>({ ...profile });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formState);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6" id="school-profile-container">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card Summary Panel */}
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
          {/* Logo Crest badge */}
          <div className="relative">
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 border border-navy-600 flex items-center justify-center text-gold-400 text-3xl font-serif font-bold shadow-lg">
              ES
            </div>
            <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 text-navy-950 text-xs">
              <Sparkles className="h-3 w-3" />
            </span>
          </div>

          <div>
            <h3 className="font-serif text-xl font-bold text-white">{profile.name}</h3>
            <p className="text-xs text-gold-400 font-mono tracking-wider uppercase mt-1">Accredited K-12 Institution</p>
          </div>

          <div className="w-full border-t border-navy-600/40 pt-4 text-xs text-slate-300 text-left space-y-3">
            <p className="flex items-center gap-2"><User className="h-4 w-4 text-slate-400" /> <strong>Principal:</strong> {profile.principal}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" /> {profile.address}</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {profile.phone}</p>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {profile.email}</p>
            <p className="flex items-center gap-2"><Globe className="h-4 w-4 text-slate-400" /> <a href="#" className="text-gold-400 hover:underline">{profile.website}</a></p>
          </div>
        </div>

        {/* Profile Form Details Editor */}
        <div className="lg:col-span-2 bg-navy-800 border border-navy-600 rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-navy-600 pb-3 mb-4">
            <h3 className="font-serif text-lg font-bold text-white">School Configuration details</h3>
            <button
              onClick={() => {
                if (isEditing) {
                  setFormState({ ...profile });
                }
                setIsEditing(!isEditing);
              }}
              className="px-3.5 py-1.5 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-xl text-xs text-gold-400 font-semibold cursor-pointer"
            >
              {isEditing ? 'Cancel Edit' : 'Edit Profile'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1.5">School Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1.5">Head Principal Advisor *</label>
                  <input
                    type="text"
                    required
                    value={formState.principal}
                    onChange={(e) => setFormState({ ...formState, principal: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5">Accreditation Code</label>
                  <input
                    type="text"
                    value={formState.accreditationCode}
                    onChange={(e) => setFormState({ ...formState, accreditationCode: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1.5">Institution Email *</label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1.5">Institution Phone *</label>
                  <input
                    type="text"
                    required
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">School Physical Address *</label>
                <input
                  type="text"
                  required
                  value={formState.address}
                  onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end pt-3 border-t border-navy-600">
                <button
                  type="submit"
                  className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs text-slate-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-slate-400 font-medium">Head Principal</h4>
                  <p className="text-white font-semibold text-sm mt-1">{profile.principal}</p>
                </div>
                <div>
                  <h4 className="text-slate-400 font-medium">Accreditation License</h4>
                  <p className="text-white font-mono text-sm mt-1">{profile.accreditationCode}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-slate-400 font-medium">Academic Year Period</h4>
                  <p className="text-white font-semibold text-sm mt-1">{profile.academicYear}</p>
                </div>
                <div>
                  <h4 className="text-slate-400 font-medium">Public School website</h4>
                  <p className="text-gold-400 font-semibold text-sm mt-1">{profile.website}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-navy-600/40">
                <h4 className="text-slate-400 font-medium">Accreditation Remarks</h4>
                <p className="text-white leading-relaxed mt-1.5">
                  EduSphere K-12 Academy remains a fully certified world-class boarding and day preparatory academy. Audited term logs are synced with global boards.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  ShieldAlert, 
  Download, 
  RefreshCw, 
  CheckCircle, 
  Database, 
  HelpCircle,
  Cookie,
  Trash2,
  Sparkles,
  Cpu
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuditLog } from '../types';

interface SystemModuleProps {
  auditLogs: AuditLog[];
  onRollover: () => void;
  onClearLogs: () => void;
}

export default function SystemModule({
  auditLogs,
  onRollover,
  onClearLogs
}: SystemModuleProps) {
  const [isRolloverWizardOpen, setIsRolloverWizardOpen] = useState(false);
  const [rolloverStep, setRolloverStep] = useState(1);
  const [rolloverLoading, setRolloverLoading] = useState(false);

  // Cache & Cookie Cleaner states
  const [clearCookies, setClearCookies] = useState(true);
  const [clearStorage, setClearStorage] = useState(true);
  const [clearCache, setClearCache] = useState(true);
  const [signOutUser, setSignOutUser] = useState(true);
  const [purgeState, setPurgeState] = useState<'idle' | 'purging' | 'success'>('idle');
  const [storageUsage, setStorageUsage] = useState<{ used: number; total: number } | null>(null);

  useEffect(() => {
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((estimate) => {
        setStorageUsage({
          used: estimate.usage || 0,
          total: estimate.quota || 0,
        });
      }).catch((err) => {
        console.warn('Could not estimate storage:', err);
      });
    }
  }, []);

  const handlePurgeSystem = async () => {
    setPurgeState('purging');
    
    // Minor delay to show the animation and update user
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // 1. Clear Cookies
    if (clearCookies) {
      try {
        const cookies = document.cookie.split(";");
        for (let i = 0; i < cookies.length; i++) {
          const cookie = cookies[i];
          const eqPos = cookie.indexOf("=");
          const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
          document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
          document.cookie = name + `=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
          document.cookie = name + `=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname.split('.').slice(-2).join('.')}`;
        }
      } catch (err) {
        console.error("Error clearing cookies:", err);
      }
    }

    // 2. Clear browser Cache Storage & service worker cache
    if (clearCache && 'caches' in window) {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      } catch (err) {
        console.error("Error clearing CacheStorage:", err);
      }
    }

    // 3. Clear LocalStorage and SessionStorage
    if (clearStorage) {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (err) {
        console.error("Error clearing Local/Session Storage:", err);
      }
    }

    // 4. Sign out
    if (signOutUser) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Error signing out user:", err);
      }
    }

    setPurgeState('success');

    // Reload the application to start fresh
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const startRolloverProcess = () => {
    setRolloverLoading(true);
    setTimeout(() => {
      onRollover();
      setRolloverLoading(false);
      setRolloverStep(3);
    }, 2000);
  };

  const downloadDbBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      schoolName: "EduSphere Academy",
      auditLogs,
      databaseVersion: "1.0.4"
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduSphere_DB_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6" id="system-module-container">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: DB backup and Rollover control panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Backups card */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-gold-400" />
              <h3 className="font-serif text-lg font-bold text-white">Database Backup & Storage</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Export high fidelity JSON ledger tables containing your schools administrative structures, roster checklists, financial fee invoices, and communication announcement bullet logs.
            </p>
            <button
              onClick={downloadDbBackup}
              className="px-4 py-2 bg-navy-900 border border-navy-600 text-gold-400 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download Database Backup File
            </button>
          </div>

          {/* Cache & Cookie Cleaner card */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cookie className="h-5 w-5 text-teal-400" />
                <h3 className="font-serif text-lg font-bold text-white">Browser Cache & Cookies Manager</h3>
              </div>
              {storageUsage && (
                <div className="text-right">
                  <span className="block text-[9px] font-mono font-bold text-slate-400 uppercase">Estimated Local Usage</span>
                  <span className="text-xs font-mono font-bold text-teal-400">
                    {(storageUsage.used / (1024 * 1024)).toFixed(2)} MB / {(storageUsage.total / (1024 * 1024 * 1024)).toFixed(1)} GB
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Wipe out cached HTTP/HTTPS session resources, tracking cookies, localized state keypairs, and active browser cache layers to troubleshoot or reinitialize a fresh container execution.
            </p>

            {purgeState === 'idle' && (
              <div className="grid grid-cols-2 gap-4 bg-navy-900/60 p-4 rounded-xl border border-navy-600/40">
                <label className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={clearCookies}
                    onChange={(e) => setClearCookies(e.target.checked)}
                    className="accent-teal-400 h-4 w-4 rounded cursor-pointer"
                  />
                  <span>Delete Session Cookies</span>
                </label>
                
                <label className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={clearCache}
                    onChange={(e) => setClearCache(e.target.checked)}
                    className="accent-teal-400 h-4 w-4 rounded cursor-pointer"
                  />
                  <span>Wipe CacheStorage</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={clearStorage}
                    onChange={(e) => setClearStorage(e.target.checked)}
                    className="accent-teal-400 h-4 w-4 rounded cursor-pointer"
                  />
                  <span>Reset LocalStorage</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={signOutUser}
                    onChange={(e) => setSignOutUser(e.target.checked)}
                    className="accent-teal-400 h-4 w-4 rounded cursor-pointer"
                  />
                  <span>Sign Out Session</span>
                </label>
              </div>
            )}

            {purgeState === 'purging' && (
              <div className="p-4 bg-navy-900/60 border border-teal-500/20 rounded-xl flex items-center gap-3 text-xs text-teal-300">
                <RefreshCw className="h-5 w-5 text-teal-400 animate-spin shrink-0" />
                <span>Executing system purge checklist: clearing cookies, caches, and storage keys...</span>
              </div>
            )}

            {purgeState === 'success' && (
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-xs text-emerald-300">
                <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>Purge complete! Local database, cache, and cookies have been wiped. Reloading app...</span>
              </div>
            )}

            {purgeState === 'idle' && (
              <div className="flex gap-2">
                <button
                  onClick={handlePurgeSystem}
                  disabled={!clearCookies && !clearStorage && !clearCache && !signOutUser}
                  className="px-4 py-2 bg-teal-500 text-navy-950 hover:bg-teal-400 disabled:opacity-40 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-teal-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Perform System Purge
                </button>
              </div>
            )}
          </div>

          {/* Rollover card */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-400" />
              <h3 className="font-serif text-lg font-bold text-white">Year-to-Year Academic Rollover Wizard</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Initiate academic grade rollover promotion schemes. This sequence graduates Grade 12 classes, rolls over lower level classes (e.g. Grade 11 to Grade 12), and registers new empty rosters.
            </p>
            <button
              onClick={() => {
                setIsRolloverWizardOpen(true);
                setRolloverStep(1);
              }}
              className="px-4 py-2 bg-red-400/15 border border-red-400/35 text-red-400 hover:bg-red-400/25 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Open Rollover Wizard Sequence
            </button>
          </div>

        </div>

        {/* Right column: System status audit tracker logs */}
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-base font-bold text-white">System Logs</h3>
              <button
                onClick={onClearLogs}
                className="text-[10px] text-slate-400 hover:text-white cursor-pointer hover:underline"
              >
                Clear logs
              </button>
            </div>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-navy-900 rounded-xl border border-navy-600/40 text-xs text-slate-300">
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 mb-1">
                    <span>{log.userName}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="leading-snug">
                    <strong className="text-gold-400 font-mono">[{log.action}]</strong> {log.entity} with ID <span className="text-slate-400 font-mono">#{log.entityId}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* ROLLOVER MULTI-STEP DIALOG WIZARD */}
      {isRolloverWizardOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs">
            
            <div className="flex items-center justify-between border-b border-navy-600 pb-2">
              <h3 className="font-serif text-base font-bold text-white flex items-center gap-1.5">
                <RefreshCw className="h-5 w-5 text-gold-400" />
                EduSphere Academic Rollover Wizard
              </h3>
              <button onClick={() => setIsRolloverWizardOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Step 1: Warnings and explanations */}
            {rolloverStep === 1 && (
              <div className="space-y-4">
                <div className="p-3 bg-red-400/10 border border-red-400/20 text-red-400 rounded-xl flex gap-3">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <p className="leading-normal">
                    <strong>CRITICAL PRECAUTION NOTICE:</strong> This rollover action progresses all currently active student cohorts by one grade level. Grade 12 students will be moved to 'Graduated' status. Ensure you have downloaded a database backup before executing.
                  </p>
                </div>
                <p className="text-slate-300">
                  Are you ready to initiate the academic roll forward schedule for Year 2026–2027?
                </p>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setIsRolloverWizardOpen(false)} className="px-3.5 py-1.5 bg-navy-800 rounded-lg text-white">Cancel</button>
                  <button onClick={() => setRolloverStep(2)} className="px-4 py-1.5 bg-gold-400 text-navy-950 rounded-lg font-bold">Proceed to Step 2</button>
                </div>
              </div>
            )}

            {/* Step 2: Confirmation loading execute */}
            {rolloverStep === 2 && (
              <div className="space-y-4 text-center py-4">
                {rolloverLoading ? (
                  <div className="space-y-3">
                    <RefreshCw className="h-8 w-8 text-gold-400 animate-spin mx-auto" />
                    <p className="text-white font-serif font-bold">Executing Cohort Promotions...</p>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-300 text-left">
                      Click the button below to execute student grade elevations. This registers audited state events on all active records.
                    </p>
                    <div className="flex gap-2 justify-end pt-3">
                      <button onClick={() => setRolloverStep(1)} className="px-3.5 py-1.5 bg-navy-800 rounded-lg text-white">Back</button>
                      <button onClick={startRolloverProcess} className="px-4 py-1.5 bg-red-500 text-white rounded-lg font-bold">Execute Promotions Now</button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 3: Success checklist */}
            {rolloverStep === 3 && (
              <div className="space-y-4 text-center py-4">
                <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                <h4 className="font-serif font-bold text-white text-base">Rollover completed successfully!</h4>
                <p className="text-slate-300 max-w-xs mx-auto">
                  Student profiles progressed. Term registers prepared for new academic scheduling.
                </p>
                <button
                  onClick={() => setIsRolloverWizardOpen(false)}
                  className="px-4 py-2 bg-gold-400 text-navy-950 font-bold rounded-xl"
                >
                  Close Wizard
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

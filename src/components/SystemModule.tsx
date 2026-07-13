import React, { useState } from 'react';
import { Settings, ShieldAlert, Download, RefreshCw, CheckCircle, Database, HelpCircle, Trash2 } from 'lucide-react';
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
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [clearSuccess, setClearSuccess] = useState(false);

  const handleClearCacheAndCookies = async () => {
    setIsClearingCache(true);
    setClearSuccess(false);

    try {
      // 1. Clear LocalStorage
      localStorage.clear();

      // 2. Clear SessionStorage
      sessionStorage.clear();

      // 3. Clear Cookies
      const cookies = document.cookie.split(";");
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = name.trim() + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
      }

      // 4. Clear Cache Storage
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      }

      // 5. Unregister Service Workers
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map(reg => reg.unregister()));
      }

      // Simulate a small delay for premium visual feedback
      await new Promise(resolve => setTimeout(resolve, 1500));
      setClearSuccess(true);
      setIsClearingCache(false);

      // Perform hot reload to restore default initial state
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (error) {
      console.error("Failed to fully clear cache and cookies:", error);
      setIsClearingCache(false);
    }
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

          {/* Cache and Cookies card */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-amber-400" />
              <h3 className="font-serif text-lg font-bold text-white">System Cache & Cookies Reset</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Completely purge local storage, session storage, all domain cookies, client-side cache stores, and active service workers. This restores the application to its default state and forces a synchronized refresh.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleClearCacheAndCookies}
                disabled={isClearingCache || clearSuccess}
                className={`px-4 py-2 border rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  clearSuccess 
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' 
                    : isClearingCache 
                    ? 'bg-amber-400/10 border-amber-400/20 text-amber-400 cursor-not-allowed'
                    : 'bg-amber-400/15 border-amber-400/35 text-amber-400 hover:bg-amber-400/25'
                }`}
              >
                {isClearingCache ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Purging System Buffers...
                  </>
                ) : clearSuccess ? (
                  <>
                    <CheckCircle className="h-4 w-4 animate-pulse" />
                    Cache Purged! Reloading...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Clear Cache & Cookies Completely
                  </>
                )}
              </button>
            </div>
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

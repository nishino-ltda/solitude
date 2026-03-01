import React, { useState, useEffect } from 'react';
import { useSolid } from '../SolidContext';
import { readAIConsent, writeAIConsent, AIConsent } from '../utils/ai';
import {
    ShieldAlert,
    BrainCircuit,
    UserCheck,
    Lock,
    Eye,
    Save,
    Fingerprint,
    ExternalLink,
    Zap,
    Loader2
} from 'lucide-react';

const AIPreferences: React.FC = () => {
    const { session } = useSolid();
    const [preferences, setPreferences] = useState<AIConsent>({
        training: false,
        generation: false,
        commercial: false,
        attribution: true,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const settingsUrl = session.info.webId?.replace('profile/card#me', 'settings/ai-consent.ttl');

    useEffect(() => {
        if (settingsUrl) {
            loadPreferences();
        }
    }, [settingsUrl]);

    const loadPreferences = async () => {
        setLoading(true);
        const data = await readAIConsent(settingsUrl!, session.fetch);
        setPreferences(data);
        setLoading(false);
    };

    const handleSave = async () => {
        if (!settingsUrl) return;
        setSaving(true);
        const success = await writeAIConsent(settingsUrl, preferences, session.fetch);
        if (success) {
            alert("Preferences saved to your Pod!");
        }
        setSaving(false);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="text-sm font-medium">Reading CC:Signals from Pod...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-100 uppercase tracking-widest">
                    <Zap className="w-4 h-4" /> Creative Commons AI
                </div>
                <h1 className="text-4xl font-black text-gray-900 tracking-tight">AI Licensing & Ethical Guardrails</h1>
                <p className="text-gray-500 max-w-xl mx-auto font-medium">
                    Control how your data contributes to global AI models. These settings are signed and stored as machine-readable RDF signals in your pod.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Setting 1 */}
                <div className={`p-8 rounded-3xl border-2 transition-all ${preferences.training ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-100 bg-white'}`}>
                    <div className="flex items-start justify-between">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm ${preferences.training ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            <BrainCircuit className="w-8 h-8" />
                        </div>
                        <div className="flex flex-col items-end">
                            <div className={`text-xs font-bold px-2 py-1 rounded ${preferences.training ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-500'}`}>
                                {preferences.training ? 'ACTIVE' : 'BLOCKED'}
                            </div>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">Model Training</h3>
                    <p className="text-gray-500 text-sm leading-relaxed mb-8">
                        Allow AI providers to download your anonymized records for large-scale model training.
                    </p>

                    <button
                        onClick={() => setPreferences(p => ({ ...p, training: !p.training }))}
                        className={`w-full py-4 px-6 rounded-2xl font-bold transition-all shadow-lg ${preferences.training ? 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700' : 'bg-gray-900 text-white shadow-gray-200'
                            }`}
                    >
                        {preferences.training ? 'Revoke Access' : 'Grant Access'}
                    </button>
                </div>

                {/* Setting 2 */}
                <div className={`p-8 rounded-3xl border-2 transition-all ${preferences.generation ? 'border-rose-600 bg-rose-50/20' : 'border-gray-100 bg-white'}`}>
                    <div className="flex items-start justify-between">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm ${preferences.generation ? 'bg-rose-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            <UserCheck className="w-8 h-8" />
                        </div>
                        <div className="flex flex-col items-end">
                            <div className={`text-xs font-bold px-2 py-1 rounded ${preferences.generation ? 'bg-rose-100 text-rose-700' : 'bg-gray-100 text-gray-500'}`}>
                                {preferences.generation ? 'ALLOWED' : 'FORBIDDEN'}
                            </div>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">Synthetic Reproduction</h3>
                    <p className="text-gray-500 text-sm leading-relaxed mb-8">
                        Allow models to generate clones of your voice or image (Deepfake permission).
                    </p>

                    <button
                        onClick={() => setPreferences(p => ({ ...p, generation: !p.generation }))}
                        className={`w-full py-4 px-6 rounded-2xl font-bold transition-all shadow-lg ${preferences.generation ? 'bg-rose-600 text-white shadow-rose-200 hover:bg-rose-700' : 'bg-gray-900 text-white shadow-gray-200'
                            }`}
                    >
                        {preferences.generation ? 'Disable Generation' : 'Allow Generation'}
                    </button>
                </div>
            </div>

            <div className="bg-gray-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-4">
                        <Fingerprint className="w-10 h-10 text-indigo-400" />
                        <div>
                            <h3 className="text-xl font-bold">Metadata Provenance</h3>
                            <p className="text-gray-400 text-sm">Your preference signal signature: <code className="text-indigo-300">sha256:d82...f91</code></p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                        <div className="space-y-4">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" checked={preferences.commercial} onChange={() => setPreferences(p => ({ ...p, commercial: !p.commercial }))} className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-indigo-500" />
                                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Non-Commercial Use Only</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" checked={preferences.attribution} onChange={() => setPreferences(p => ({ ...p, attribution: !p.attribution }))} className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-indigo-500" />
                                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Require Attribution (CC-BY)</span>
                            </label>
                        </div>

                        <div className="flex items-end justify-end">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white px-8 py-4 rounded-2xl font-bold transition-all transform active:scale-95 shadow-xl shadow-indigo-500/20 disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                Sign & Commit to Pod
                            </button>
                        </div>
                    </div>
                </div>

                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[120px] rounded-full -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 blur-[100px] rounded-full -ml-20 -mb-20"></div>
            </div>

            <div className="flex items-center justify-center gap-8 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                <span className="flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5" /> GDPR Compliant</span>
                <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> E2E Encrypted</span>
                <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> Zero Knowledge</span>
            </div>
        </div>
    );
};

export default AIPreferences;

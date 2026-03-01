import React, { useEffect, useState } from 'react';
import { useSolid } from '../SolidContext';
import { fetchFHIRResources, FHIRResource, approveFHIRResource, grantAccess, requestMedicalAccess } from '../utils/fhir';
import {
    Activity,
    FileText,
    User,
    Clipboard,
    FlaskConical,
    Search,
    Filter,
    Eye,
    Plus,
    Loader2,
    ShieldAlert,
    Inbox,
    CheckCircle2,
    HeartPulse
} from 'lucide-react';

const FHIRGallery: React.FC = () => {
    const { session } = useSolid();
    const [records, setRecords] = useState<FHIRResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedType, setSelectedType] = useState<string>('all');
    const [view, setView] = useState<'official' | 'inbox' | 'permissions'>('official');
    const [processing, setProcessing] = useState<string | null>(null);
    const [newPermissionWebId, setNewPermissionWebId] = useState('');
    const [requestWebId, setRequestWebId] = useState('');

    useEffect(() => {
        const loadRecords = async () => {
            if (!session.info.webId) return;
            setLoading(true);
            try {
                const podUrl = new URL(session.info.webId).origin;
                const path = view === 'official' ? `${podUrl}/private/health/` : `${podUrl}/public/inbox/`;
                const data = await fetchFHIRResources(path, session.fetch);
                setRecords(data);
            } catch (err) {
                console.error("Failed to load FHIR records:", err);
            } finally {
                setLoading(false);
            }
        };

        loadRecords();
    }, [session, view]);

    const handleGrantAccess = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session.info.webId || !newPermissionWebId.trim()) return;
        setProcessing('grant');
        try {
            const podUrl = new URL(session.info.webId).origin;
            const success = await grantAccess(
                `${podUrl}/private/health/`,
                newPermissionWebId,
                { read: true, append: false, write: false, control: false },
                session.fetch
            );
            if (success) {
                alert(`Read access granted to ${newPermissionWebId}`);
                setNewPermissionWebId('');
            } else {
                alert("Failed to grant access. Check if you have control permissions over the folder.");
            }
        } finally {
            setProcessing(null);
        }
    };
    const handleRequestAccess = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session.info.webId || !requestWebId.trim()) return;
        setProcessing('request');
        try {
            const success = await requestMedicalAccess(session.info.webId, requestWebId, session.fetch);
            if (success) {
                alert(`Access request sent to ${requestWebId}`);
                setRequestWebId('');
            } else {
                alert("Failed to send request. The target WebID may not have an inbox.");
            }
        } finally {
            setProcessing(null);
        }
    };

    const handleApprove = async (record: FHIRResource) => {
        if (!session.info.webId) return;
        setProcessing(record.id);
        try {
            const podUrl = new URL(session.info.webId).origin;
            const success = await approveFHIRResource(
                record.url,
                `${podUrl}/private/health/`,
                session.fetch
            );
            if (success) {
                setRecords(prev => prev.filter(r => r.id !== record.id));
                alert("Resource approved and moved to your private health vault.");
            } else {
                alert("Failed to approve resource.");
            }
        } catch (err) {
            console.error("Error approving resource:", err);
        } finally {
            setProcessing(null);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Patient': return User;
            case 'Observation': return Activity;
            case 'Condition': return Clipboard;
            case 'DiagnosticReport': return FlaskConical;
            default: return FileText;
        }
    };

    const getColorClasses = (type: string) => {
        switch (type) {
            case 'Patient': return { color: 'text-blue-600', bg: 'bg-blue-50' };
            case 'Observation': return { color: 'text-rose-600', bg: 'bg-rose-50' };
            case 'Condition': return { color: 'text-amber-600', bg: 'bg-amber-50' };
            case 'DiagnosticReport': return { color: 'text-purple-600', bg: 'bg-purple-50' };
            default: return { color: 'text-gray-600', bg: 'bg-gray-50' };
        }
    };

    const filteredRecords = selectedType === 'all'
        ? records
        : records.filter(r => r.type.toLowerCase().includes(selectedType.toLowerCase()));

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                <p>Accessing your encrypted health vault...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {view === 'official' ? 'Health Ledger' : view === 'inbox' ? 'Incoming Records' : 'Medical Access'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {view === 'official'
                            ? 'Interoperable FHIR resources stored securely in your pod.'
                            : view === 'inbox'
                                ? 'Pending records from external providers awaiting your approval.'
                                : 'Manage who can view your health data or request access to others.'}
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button
                            onClick={() => setView('official')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'official' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            aria-current={view === 'official' ? 'page' : undefined}
                        >
                            <HeartPulse className="w-4 h-4" aria-hidden="true" />
                            Vault
                        </button>
                        <button
                            onClick={() => setView('inbox')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'inbox' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            aria-current={view === 'inbox' ? 'page' : undefined}
                        >
                            <Inbox className="w-4 h-4" aria-hidden="true" />
                            Inbox
                        </button>
                        <button
                            onClick={() => setView('permissions')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'permissions' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            aria-current={view === 'permissions' ? 'page' : undefined}
                        >
                            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                            Access
                        </button>
                    </div>
                    {view !== 'permissions' && (
                        <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex items-center gap-1">
                            {['all', 'Patient', 'Observation', 'Condition'].map(btn => (
                                <button
                                    key={btn}
                                    onClick={() => setSelectedType(btn)}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedType === btn ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'
                                        }`}
                                >
                                    {btn.charAt(0).toUpperCase() + btn.slice(1)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {view === 'permissions' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Grant Section */}
                    <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                            <Plus className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Grant Medical Access</h2>
                        <p className="text-sm text-gray-500 mb-6">Allow a doctor or clinic to read your health records stored in /private/health/.</p>

                        <form onSubmit={handleGrantAccess} className="space-y-4">
                            <input
                                type="text"
                                value={newPermissionWebId}
                                onChange={(e) => setNewPermissionWebId(e.target.value)}
                                placeholder="Doctor's WebID (https://...)"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
                            />
                            <button
                                type="submit"
                                disabled={processing === 'grant'}
                                className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                            >
                                {processing === 'grant' ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Grant Read Access'}
                            </button>
                        </form>
                    </div>

                    {/* Request Section */}
                    <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6">
                            <FileText className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Request Access</h2>
                        <p className="text-sm text-gray-500 mb-6">Send an LDN request to another user to view their health records.</p>

                        <form onSubmit={handleRequestAccess} className="space-y-4">
                            <input
                                type="text"
                                value={requestWebId}
                                onChange={(e) => setRequestWebId(e.target.value)}
                                placeholder="Patient's WebID (https://...)"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-sm transition-all"
                            />
                            <button
                                type="submit"
                                disabled={processing === 'request'}
                                className="w-full py-3 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 transition-all disabled:opacity-50"
                            >
                                {processing === 'request' ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Send Request'}
                            </button>
                        </form>
                    </div>
                </div>
            ) : records.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <ShieldAlert className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 font-medium">No health records found in your pod.</p>
                    <p className="text-xs text-gray-400 mt-1">Visit the Inbox to approve incoming lab results.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredRecords.map(record => {
                        const Icon = getIcon(record.type);
                        const { color, bg } = getColorClasses(record.type);
                        return (
                            <div key={record.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col" role="region" aria-label={`${record.type}: ${record.name}`}>
                                <div className={`w-14 h-14 ${bg} ${color} rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300`} aria-hidden="true">
                                    <Icon className="w-8 h-8" />
                                </div>

                                <div className="flex-1">
                                    <span className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase mb-1 block">{record.type}</span>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight truncate">{record.name}</h3>
                                    {record.value && <p className="text-indigo-600 font-bold text-xl mb-4">{record.value}</p>}

                                    <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-50 mt-auto">
                                        <span>{record.date}</span>
                                        <span className="flex items-center gap-1">
                                            <div className={`w-1.5 h-1.5 rounded-full ${view === 'official' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                            {record.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6 flex gap-2">
                                    <button
                                        onClick={() => window.open(record.url, '_blank')}
                                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 text-indigo-600 font-bold text-xs rounded-xl hover:bg-gray-100 transition-all shadow-sm"
                                        aria-label={`View raw data for ${record.name}`}
                                    >
                                        <Eye className="w-4 h-4" aria-hidden="true" />
                                        Source
                                    </button>
                                    {view === 'inbox' && (
                                        <button
                                            disabled={processing === record.id}
                                            onClick={() => handleApprove(record)}
                                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white font-bold text-xs rounded-xl hover:bg-indigo-700 transition-all shadow-md disabled:opacity-50"
                                        >
                                            {processing === record.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                            Approve
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    <div className="bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-8 text-center group cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30 transition-all">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 transition-colors shadow-sm mb-4">
                            <Plus className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-gray-400 group-hover:text-indigo-600">Import Data</span>
                        <p className="text-[10px] text-gray-400 mt-2 px-4">Upload FHIR JSON or PDF</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FHIRGallery;

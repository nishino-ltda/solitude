import React, { useState } from 'react';
import {
    Activity,
    FileText,
    User,
    Clipboard,
    FlaskConical,
    Search,
    Filter,
    Eye,
    ArrowRight
} from 'lucide-react';

const FHIRGallery: React.FC = () => {
    const [selectedType, setSelectedType] = useState<string>('all');

    // Unified health record mock data
    const records = [
        { id: '1', type: 'Patient', name: 'John Doe', date: '2026-02-15', status: 'Active', icon: User, color: 'text-blue-600', bg: 'bg-blue-50' },
        { id: '2', type: 'Observation', name: 'Blood Glucose', value: '110 mg/dL', date: '2026-02-27', status: 'Final', icon: Activity, color: 'text-rose-600', bg: 'bg-rose-50' },
        { id: '3', type: 'Condition', name: 'Type 2 Diabetes', date: '2025-11-20', status: 'Confirmed', icon: Clipboard, color: 'text-amber-600', bg: 'bg-amber-50' },
        { id: '4', type: 'DiagnosticReport', name: 'Lipid Panel', date: '2026-01-10', status: 'Final', icon: FlaskConical, color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    return (
        <div className="space-y-8">
            {/* Header & Filter */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Health Ledger</h1>
                    <p className="text-gray-500 mt-1">Interoperable FHIR resources stored in your pod.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex items-center gap-1">
                        {['all', 'Patient', 'Observation', 'Report'].map(btn => (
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
                    <button className="p-2 bg-white border border-gray-100 rounded-xl text-gray-500 hover:text-indigo-600 transition-colors">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Records Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {records.map(record => (
                    <div key={record.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col">
                        <div className={`w-14 h-14 ${record.bg} ${record.color} rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                            <record.icon className="w-8 h-8" />
                        </div>

                        <div className="flex-1">
                            <span className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase mb-1 block">{record.type}</span>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight">{record.name}</h3>
                            {record.value && <p className="text-indigo-600 font-bold text-xl mb-4">{record.value}</p>}

                            <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-50 mt-auto">
                                <span>{record.date}</span>
                                <span className="flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                    {record.status}
                                </span>
                            </div>
                        </div>

                        <button className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-gray-50 text-indigo-600 font-bold text-xs rounded-xl hover:bg-indigo-600 hover:text-white transition-all">
                            <Eye className="w-4 h-4" />
                            Raw Data
                        </button>
                    </div>
                ))}

                {/* Add New Record Placeholder */}
                <div className="bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-8 text-center group cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30 transition-all">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 transition-colors shadow-sm mb-4">
                        <PlusIcon />
                    </div>
                    <span className="text-xs font-bold text-gray-400 group-hover:text-indigo-600">Sync Provider</span>
                    <p className="text-[10px] text-gray-400 mt-2 px-4">Connect to EPIC or Mayo Clinic</p>
                </div>
            </div>
        </div>
    );
};

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

export default FHIRGallery;

import React, { useState } from 'react';
import { useSolid } from '../SolidContext';
import { ShieldCheck, LogIn, Server } from 'lucide-react';

const Landing: React.FC = () => {
    const { login } = useSolid();
    const [issuer, setIssuer] = useState('http://localhost:3000/');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        login(issuer);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-indigo-100 p-10 space-y-8 border border-gray-100">
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 mb-6">
                        <ShieldCheck className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Sovereign Dash</h1>
                    <p className="mt-3 text-gray-500 font-medium">Your data, your rules. Enter the Pod.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 px-1">Identity Provider</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Server className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                value={issuer}
                                onChange={(e) => setIssuer(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all sm:text-sm"
                                placeholder="https://solidcommunity.net"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
                    >
                        <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                            <LogIn className="h-5 w-5 text-indigo-300 group-hover:text-indigo-100 transition-colors" />
                        </span>
                        Enter My Pod
                    </button>
                </form>

                <div className="text-center text-xs text-gray-400">
                    Don't have a pod? <a href="http://localhost:3000/" className="text-indigo-600 font-bold hover:underline">Register on your local node</a>
                </div>
            </div>

            <div className="mt-12 text-sm text-gray-400 flex items-center gap-6">
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Solid Protocol</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> FHIR Ready</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Ethical AI</span>
            </div>
        </div>
    );
};

export default Landing;

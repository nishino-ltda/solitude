import React, { useState } from 'react';
import { useSolid } from '../SolidContext';
import {
    FolderIcon,
    HeartPulse,
    ShieldCheck,
    Users,
    LogOut,
    Menu,
    Settings,
    Home,
    Bell
} from 'lucide-react';
import Explorer from './Explorer';
import FHIRGallery from './FHIRGallery';
import AIPreferences from './AIPreferences';
import Landing from './Landing';
import SocialFeed from './SocialFeed';
import Notifications from './Notifications';

const MainLayout: React.FC = () => {
    const { session, loading, logout } = useSolid();
    const [activeTab, setActiveTab] = useState<'home' | 'explorer' | 'fhir' | 'ethics' | 'social' | 'notifications'>('home');

    if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
    if (!session.info.isLoggedIn) return <Landing />;

    const menuItems = [
        { id: 'home', label: 'Overview', icon: Home },
        { id: 'explorer', label: 'My Pod Drive', icon: FolderIcon },
        { id: 'fhir', label: 'Health Data (FHIR)', icon: HeartPulse },
        { id: 'ethics', label: 'AI Licensing', icon: ShieldCheck },
        { id: 'social', label: 'Social', icon: Users },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    return (
        <div className="flex h-screen bg-white">
            {/* Sidebar */}
            <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6" />
                        Sovereign Dash
                    </h1>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === item.id
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-200 space-y-2">
                    <div className="flex items-center gap-3 px-3 py-2 text-xs text-gray-500 overflow-hidden">
                        <div className="truncate font-mono">{session.info.webId}</div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Log Out
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
                    <h2 className="text-lg font-semibold text-gray-800 capitalize">
                        {activeTab === 'home' ? 'Welcome back' : activeTab}
                    </h2>
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-gray-400 hover:text-gray-600">
                            <Settings className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-8">
                    {activeTab === 'home' && <OverviewStats setActiveTab={setActiveTab} />}
                    {activeTab === 'explorer' && <Explorer />}
                    {activeTab === 'fhir' && <FHIRGallery />}
                    {activeTab === 'ethics' && <AIPreferences />}
                    {activeTab === 'social' && <SocialFeed />}
                    {activeTab === 'notifications' && <Notifications />}
                </main>
            </div>
        </div>
    );
};

const OverviewStats: React.FC<{ setActiveTab: (t: any) => void }> = ({ setActiveTab }) => (
    <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg">
                <h3 className="text-sm font-medium opacity-80">Storage Used</h3>
                <p className="text-3xl font-bold mt-2">1.2 GB</p>
                <button onClick={() => setActiveTab('explorer')} className="mt-4 text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition-colors">
                    Manage Files
                </button>
            </div>
            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-sm font-medium text-gray-500">FHIR Resources</h3>
                <p className="text-3xl font-bold mt-2 text-gray-900">24 items</p>
                <button onClick={() => setActiveTab('fhir')} className="mt-4 text-xs text-indigo-600 font-semibold hover:text-indigo-800">
                    View Records →
                </button>
            </div>
            <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-sm font-medium text-gray-500">AI Trust Score</h3>
                <p className="text-3xl font-bold mt-2 text-green-600">High</p>
                <button onClick={() => setActiveTab('ethics')} className="mt-4 text-xs text-indigo-600 font-semibold hover:text-indigo-800">
                    Set Permissions →
                </button>
            </div>
        </div>
    </div>
);

export default MainLayout;

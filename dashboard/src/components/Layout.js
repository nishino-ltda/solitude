import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useSolid } from '../SolidContext';
import { FolderIcon, HeartPulse, ShieldCheck, Users, LogOut, Settings, Home } from 'lucide-react';
import Explorer from './Explorer';
import FHIRGallery from './FHIRGallery';
import AIPreferences from './AIPreferences';
import Landing from './Landing';
const MainLayout = () => {
    const { session, loading, logout } = useSolid();
    const [activeTab, setActiveTab] = useState('home');
    if (loading)
        return _jsx("div", { className: "flex items-center justify-center h-screen", children: "Loading..." });
    if (!session.info.isLoggedIn)
        return _jsx(Landing, {});
    const menuItems = [
        { id: 'home', label: 'Overview', icon: Home },
        { id: 'explorer', label: 'My Pod Drive', icon: FolderIcon },
        { id: 'fhir', label: 'Health Data (FHIR)', icon: HeartPulse },
        { id: 'ethics', label: 'AI Licensing', icon: ShieldCheck },
        { id: 'social', label: 'Social', icon: Users },
    ];
    return (_jsxs("div", { className: "flex h-screen bg-white", children: [_jsxs("div", { className: "w-64 bg-gray-50 border-r border-gray-200 flex flex-col", children: [_jsx("div", { className: "p-6", children: _jsxs("h1", { className: "text-xl font-bold text-indigo-600 flex items-center gap-2", children: [_jsx(ShieldCheck, { className: "w-6 h-6" }), "Sovereign Dash"] }) }), _jsx("nav", { className: "flex-1 px-4 space-y-1", children: menuItems.map((item) => (_jsxs("button", { onClick: () => setActiveTab(item.id), className: `w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === item.id
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`, children: [_jsx(item.icon, { className: "w-5 h-5" }), item.label] }, item.id))) }), _jsxs("div", { className: "p-4 border-t border-gray-200 space-y-2", children: [_jsx("div", { className: "flex items-center gap-3 px-3 py-2 text-xs text-gray-500 overflow-hidden", children: _jsx("div", { className: "truncate font-mono", children: session.info.webId }) }), _jsxs("button", { onClick: logout, className: "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors", children: [_jsx(LogOut, { className: "w-5 h-5" }), "Log Out"] })] })] }), _jsxs("div", { className: "flex-1 flex flex-col min-w-0 overflow-hidden", children: [_jsxs("header", { className: "h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-800 capitalize", children: activeTab === 'home' ? 'Welcome back' : activeTab }), _jsx("div", { className: "flex items-center gap-4", children: _jsx("button", { className: "p-2 text-gray-400 hover:text-gray-600", children: _jsx(Settings, { className: "w-5 h-5" }) }) })] }), _jsxs("main", { className: "flex-1 overflow-y-auto p-8", children: [activeTab === 'home' && _jsx(OverviewStats, { setActiveTab: setActiveTab }), activeTab === 'explorer' && _jsx(Explorer, {}), activeTab === 'fhir' && _jsx(FHIRGallery, {}), activeTab === 'ethics' && _jsx(AIPreferences, {}), activeTab === 'social' && _jsx("div", { className: "text-center py-20 text-gray-500", children: "Social feature coming soon..." })] })] })] }));
};
const OverviewStats = ({ setActiveTab }) => (_jsx("div", { className: "space-y-8", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [_jsxs("div", { className: "p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg", children: [_jsx("h3", { className: "text-sm font-medium opacity-80", children: "Storage Used" }), _jsx("p", { className: "text-3xl font-bold mt-2", children: "1.2 GB" }), _jsx("button", { onClick: () => setActiveTab('explorer'), className: "mt-4 text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition-colors", children: "Manage Files" })] }), _jsxs("div", { className: "p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow", children: [_jsx("h3", { className: "text-sm font-medium text-gray-500", children: "FHIR Resources" }), _jsx("p", { className: "text-3xl font-bold mt-2 text-gray-900", children: "24 items" }), _jsx("button", { onClick: () => setActiveTab('fhir'), className: "mt-4 text-xs text-indigo-600 font-semibold hover:text-indigo-800", children: "View Records \u2192" })] }), _jsxs("div", { className: "p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow", children: [_jsx("h3", { className: "text-sm font-medium text-gray-500", children: "AI Trust Score" }), _jsx("p", { className: "text-3xl font-bold mt-2 text-green-600", children: "High" }), _jsx("button", { onClick: () => setActiveTab('ethics'), className: "mt-4 text-xs text-indigo-600 font-semibold hover:text-indigo-800", children: "Set Permissions \u2192" })] })] }) }));
export default MainLayout;

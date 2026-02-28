import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useSolid } from '../SolidContext';
import { getSolidDataset, getContainedResourceUrlAll } from "@inrupt/solid-client";
import { FileIcon, FolderIcon, MoreVertical, Plus, Upload, Search, ChevronRight } from 'lucide-react';
const Explorer = () => {
    const { session } = useSolid();
    const [currentPath, setCurrentPath] = useState('');
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (session.info.webId) {
            // Get the storage root from WebID (simplified for local CSS)
            const storageRoot = session.info.webId.replace('profile/card#me', '');
            setCurrentPath(storageRoot);
        }
    }, [session]);
    useEffect(() => {
        if (currentPath) {
            fetchResources(currentPath);
        }
    }, [currentPath]);
    const fetchResources = async (path) => {
        setLoading(true);
        try {
            const dataset = await getSolidDataset(path, { fetch: session.fetch });
            const memberUrls = getContainedResourceUrlAll(dataset);
            setResources(memberUrls);
        }
        catch (error) {
            console.error("Failed to fetch resources:", error);
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-500", children: [_jsx("button", { onClick: () => setCurrentPath(session.info.webId.replace('profile/card#me', '')), className: "hover:text-indigo-600 transition-colors", children: "Root" }), _jsx(ChevronRight, { className: "w-4 h-4" }), _jsx("span", { className: "font-medium text-gray-900 truncate max-w-[200px]", children: currentPath.split('/').pop() || 'Storage' })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" }), _jsx("input", { type: "text", placeholder: "Search files...", className: "pl-9 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-64 transition-all" })] }), _jsxs("button", { className: "flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95", children: [_jsx(Plus, { className: "w-4 h-4" }), "New"] })] })] }), _jsxs("div", { className: "bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden", children: [_jsxs("div", { className: "grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50/50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider", children: [_jsx("div", { className: "col-span-6", children: "Name" }), _jsx("div", { className: "col-span-3", children: "Modified" }), _jsx("div", { className: "col-span-2", children: "Size" }), _jsx("div", { className: "col-span-1" })] }), loading ? (_jsxs("div", { className: "p-12 text-center text-gray-400 flex flex-col items-center gap-3", children: [_jsx("div", { className: "w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" }), _jsx("span", { children: "Accessing Pod..." })] })) : resources.length === 0 ? (_jsxs("div", { className: "p-12 text-center text-gray-400 flex flex-col items-center gap-4", children: [_jsx("div", { className: "w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center", children: _jsx(Upload, { className: "w-8 h-8 opacity-20" }) }), _jsx("p", { children: "This folder is empty. Start by uploading something!" })] })) : (_jsx("div", { className: "divide-y divide-gray-50", children: resources.map((url) => {
                            const name = url.endsWith('/') ? url.slice(0, -1).split('/').pop() : url.split('/').pop();
                            const isDir = url.endsWith('/');
                            return (_jsxs("div", { className: "grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-indigo-50/30 transition-colors group cursor-pointer", onClick: () => isDir && setCurrentPath(url), children: [_jsxs("div", { className: "col-span-6 flex items-center gap-3", children: [isDir ? (_jsx("div", { className: "w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600", children: _jsx(FolderIcon, { className: "w-6 h-6" }) })) : (_jsx("div", { className: "w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600", children: _jsx(FileIcon, { className: "w-6 h-6" }) })), _jsxs("div", { children: [_jsx("span", { className: "block text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors", children: name }), _jsx("span", { className: "block text-xs text-gray-400", children: isDir ? 'Folder' : name?.split('.').pop()?.toUpperCase() || 'File' })] })] }), _jsx("div", { className: "col-span-3 text-sm text-gray-500", children: "Oct 24, 2026" }), _jsx("div", { className: "col-span-2 text-sm text-gray-500", children: isDir ? '--' : '2.4 MB' }), _jsx("div", { className: "col-span-1 flex justify-end", children: _jsx("button", { className: "p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-all opacity-0 group-hover:opacity-100", children: _jsx(MoreVertical, { className: "w-5 h-5" }) }) })] }, url));
                        }) }))] })] }));
};
export default Explorer;

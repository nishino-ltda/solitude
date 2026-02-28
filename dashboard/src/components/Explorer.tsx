import React, { useEffect, useState } from 'react';
import { useSolid } from '../SolidContext';
import {
    getSolidDataset,
    getContainedResourceUrlAll,
    getFile,
    isContainer
} from "@inrupt/solid-client";
import {
    FileIcon,
    FolderIcon,
    MoreVertical,
    Plus,
    Upload,
    Search,
    ChevronRight
} from 'lucide-react';

const Explorer: React.FC = () => {
    const { session } = useSolid();
    const [currentPath, setCurrentPath] = useState<string>('');
    const [resources, setResources] = useState<string[]>([]);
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

    const fetchResources = async (path: string) => {
        setLoading(true);
        try {
            const dataset = await getSolidDataset(path, { fetch: session.fetch });
            const memberUrls = getContainedResourceUrlAll(dataset);
            setResources(memberUrls);
        } catch (error) {
            console.error("Failed to fetch resources:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <button onClick={() => setCurrentPath(session.info.webId!.replace('profile/card#me', ''))} className="hover:text-indigo-600 transition-colors">Root</button>
                    <ChevronRight className="w-4 h-4" />
                    <span className="font-medium text-gray-900 truncate max-w-[200px]">{currentPath.split('/').pop() || 'Storage'}</span>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search files..."
                            className="pl-9 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-64 transition-all"
                        />
                    </div>
                    <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
                        <Plus className="w-4 h-4" />
                        New
                    </button>
                </div>
            </div>

            {/* Resource Grid/List */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50/50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <div className="col-span-6">Name</div>
                    <div className="col-span-3">Modified</div>
                    <div className="col-span-2">Size</div>
                    <div className="col-span-1"></div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <span>Accessing Pod...</span>
                    </div>
                ) : resources.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                            <Upload className="w-8 h-8 opacity-20" />
                        </div>
                        <p>This folder is empty. Start by uploading something!</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {resources.map((url) => {
                            const name = url.endsWith('/') ? url.slice(0, -1).split('/').pop() : url.split('/').pop();
                            const isDir = url.endsWith('/');

                            return (
                                <div
                                    key={url}
                                    className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-indigo-50/30 transition-colors group cursor-pointer"
                                    onClick={() => isDir && setCurrentPath(url)}
                                >
                                    <div className="col-span-6 flex items-center gap-3">
                                        {isDir ? (
                                            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                                                <FolderIcon className="w-6 h-6" />
                                            </div>
                                        ) : (
                                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                                                <FileIcon className="w-6 h-6" />
                                            </div>
                                        )}
                                        <div>
                                            <span className="block text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{name}</span>
                                            <span className="block text-xs text-gray-400">{isDir ? 'Folder' : name?.split('.').pop()?.toUpperCase() || 'File'}</span>
                                        </div>
                                    </div>
                                    <div className="col-span-3 text-sm text-gray-500">Oct 24, 2026</div>
                                    <div className="col-span-2 text-sm text-gray-500">{isDir ? '--' : '2.4 MB'}</div>
                                    <div className="col-span-1 flex justify-end">
                                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Explorer;

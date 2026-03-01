import React, { useEffect, useState } from 'react';
import { useSolid } from '../SolidContext';
import { fetchNotifications, dismissNotification, LDNNotification } from '../utils/notifications';
import { followWebID } from '../utils/social';
import { grantAccess } from '../utils/fhir';
import {
    Bell,
    UserPlus,
    ShieldAlert,
    Check,
    X,
    Loader2,
    Info,
    ExternalLink
} from 'lucide-react';

const Notifications: React.FC = () => {
    const { session } = useSolid();
    const [notifications, setNotifications] = useState<LDNNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);

    const loadNotifications = async () => {
        if (!session.info.webId) return;
        setLoading(true);
        try {
            const podUrl = new URL(session.info.webId).origin;
            const inboxUrl = `${podUrl}/public/inbox/`;
            const data = await fetchNotifications(inboxUrl, session.fetch);
            setNotifications(data);
        } catch (err) {
            console.error("Failed to load notifications:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, [session]);

    const handleAcceptFollow = async (notification: LDNNotification) => {
        if (!session.info.webId) return;
        setProcessing(notification.url);
        try {
            // Logic to follow back or just acknowledge
            const success = await followWebID(session.info.webId, notification.actor, session.fetch);
            if (success) {
                await dismissNotification(notification.url, session.fetch);
                setNotifications(prev => prev.filter(n => n.url !== notification.url));
            }
        } catch (err) {
            console.error("Error accepting follow:", err);
        } finally {
            setProcessing(null);
        }
    };

    const handleGrantMedicalAccess = async (notification: LDNNotification) => {
        if (!session.info.webId) return;
        setProcessing(notification.url);
        try {
            const podUrl = new URL(session.info.webId).origin;
            const success = await grantAccess(
                `${podUrl}/private/health/`,
                notification.actor,
                { read: true, append: false, write: false, control: false },
                session.fetch
            );
            if (success) {
                await dismissNotification(notification.url, session.fetch);
                setNotifications(prev => prev.filter(n => n.url !== notification.url));
                alert(`Access granted to ${notification.actor}`);
            }
        } catch (err) {
            console.error("Error granting access:", err);
        } finally {
            setProcessing(null);
        }
    };

    const handleDismiss = async (notification: LDNNotification) => {
        setProcessing(notification.url);
        try {
            await dismissNotification(notification.url, session.fetch);
            setNotifications(prev => prev.filter(n => n.url !== notification.url));
        } finally {
            setProcessing(null);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                <p>Checking your inbox for updates...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                    <p className="text-gray-500 mt-1">Manage incoming social and medical requests from the decentralized web.</p>
                </div>
                <button
                    onClick={loadNotifications}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                    aria-label="Refresh notifications"
                >
                    <Bell className="w-5 h-5" />
                </button>
            </div>

            {notifications.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300 opacity-50" />
                    <p className="text-gray-500 font-medium">Your inbox is clear.</p>
                    <p className="text-xs text-gray-400 mt-1">Incoming interactions will appear here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {notifications.map(notification => (
                        <div
                            key={notification.url}
                            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex items-center gap-6 group hover:shadow-md transition-shadow"
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${notification.type === 'Follow' ? 'bg-indigo-50 text-indigo-600' :
                                    notification.type === 'Offer' ? 'bg-rose-50 text-rose-600' : 'bg-gray-50 text-gray-600'
                                }`}>
                                {notification.type === 'Follow' ? <UserPlus className="w-6 h-6" /> :
                                    notification.type === 'Offer' ? <ShieldAlert className="w-6 h-6" /> : <Info className="w-6 h-6" />}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-bold text-gray-900 truncate">
                                            {notification.type === 'Follow' ? 'Social Follow' :
                                                notification.type === 'Offer' ? 'Medical Access Request' : 'Unknown Request'}
                                        </h3>
                                        <p className="text-sm text-gray-500 truncate mt-0.5">
                                            From: <span className="font-mono text-xs">{notification.actor}</span>
                                        </p>
                                    </div>
                                    {notification.published && (
                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {new Date(notification.published).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                                {notification.summary && (
                                    <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                                        "{notification.summary}"
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                {notification.type === 'Follow' && (
                                    <button
                                        disabled={processing === notification.url}
                                        onClick={() => handleAcceptFollow(notification)}
                                        className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                                        aria-label="Follow back and dismiss"
                                    >
                                        {processing === notification.url ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                    </button>
                                )}
                                {notification.type === 'Offer' && (
                                    <button
                                        disabled={processing === notification.url}
                                        onClick={() => handleGrantMedicalAccess(notification)}
                                        className="p-2.5 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                                        aria-label="Grant medical access"
                                    >
                                        {processing === notification.url ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldAlert className="w-5 h-5" />}
                                    </button>
                                )}
                                <button
                                    disabled={processing === notification.url}
                                    onClick={() => handleDismiss(notification)}
                                    className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 hover:text-gray-600 transition-all active:scale-95 disabled:opacity-50"
                                    aria-label="Dismiss notification"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => window.open(notification.actor, '_blank')}
                                    className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 hover:text-gray-600 transition-all active:scale-95"
                                    aria-label="View actor profile"
                                >
                                    <ExternalLink className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;

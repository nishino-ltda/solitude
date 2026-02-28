import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    login,
    logout,
    handleIncomingRedirect,
    getDefaultSession
} from "@inrupt/solid-client-authn-browser";

interface SolidContextType {
    session: any;
    loading: boolean;
    login: (issuer: string) => Promise<void>;
    logout: () => Promise<void>;
}

const SolidContext = createContext<SolidContextType | null>(null);

export const SolidProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [session, setSession] = useState(getDefaultSession());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            await handleIncomingRedirect({ restorePreviousSession: true });
            setSession(getDefaultSession());
            setLoading(false);
        };
        init();
    }, []);

    const handleLogin = async (issuer: string) => {
        await login({
            oidcIssuer: issuer,
            redirectUrl: window.location.href,
            clientName: "Sovereign Dash",
        });
    };

    const handleLogout = async () => {
        await logout();
        setSession(getDefaultSession());
    };

    return (
        <SolidContext.Provider value={{ session, loading, login: handleLogin, logout: handleLogout }}>
            {children}
        </SolidContext.Provider>
    );
};

export const useSolid = () => {
    const context = useContext(SolidContext);
    if (!context) throw new Error("useSolid must be used within SolidProvider");
    return context;
};

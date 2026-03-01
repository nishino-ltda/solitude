import { render, screen, renderHook } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SolidProvider, useSolid } from './SolidContext';
import React from 'react';

const TestComponent = () => {
    const { session, loading } = useSolid();
    if (loading) return <div>Loading...</div>;
    return <div>{session.info.isLoggedIn ? 'Logged In' : 'Logged Out'}</div>;
};

describe('SolidContext', () => {
    it('shows logged out state after loading', async () => {
        render(
            <SolidProvider>
                <TestComponent />
            </SolidProvider>
        );
        expect(await screen.findByText('Logged Out')).toBeDefined();
    });

    it('calls login with correct params', async () => {
        const { login: loginMock } = await import('@inrupt/solid-client-authn-browser');
        const { result } = renderHook(() => useSolid(), { wrapper: SolidProvider });
        await result.current.login('https://broker.pod.invalid');
        expect(loginMock).toHaveBeenCalledWith(expect.objectContaining({
            oidcIssuer: 'https://broker.pod.invalid'
        }));
    });

    it('calls logout and resets session', async () => {
        const { logout: logoutMock } = await import('@inrupt/solid-client-authn-browser');
        const { result } = renderHook(() => useSolid(), { wrapper: SolidProvider });
        await result.current.logout();
        expect(logoutMock).toHaveBeenCalled();
    });
});

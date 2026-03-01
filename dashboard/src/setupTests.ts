import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Solid Authneitcation
vi.mock('@inrupt/solid-client-authn-browser', () => ({
    login: vi.fn(),
    logout: vi.fn(),
    handleIncomingRedirect: vi.fn(),
    getDefaultSession: vi.fn(() => ({
        info: { isLoggedIn: false },
        fetch: vi.fn(),
    })),
}));

// Global fetch mock if needed
global.fetch = vi.fn();

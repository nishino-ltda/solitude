import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchNotifications, dismissNotification } from './notifications';
import * as solidClient from "@inrupt/solid-client";

vi.mock("@inrupt/solid-client", () => ({
    getSolidDataset: vi.fn(),
    getContainedResourceUrlAll: vi.fn(),
    getFile: vi.fn(),
    deleteFile: vi.fn(),
}));

describe('Notifications Utils', () => {
    const mockInboxUrl = 'https://pod.example/inbox/';
    const mockFetch = vi.fn() as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fetches and parses notifications correctly', async () => {
        const mockUrls = [
            'https://pod.example/inbox/notif1.jsonld',
            'https://pod.example/inbox/notif2.jsonld'
        ];
        const mockFollowNotif = JSON.stringify({
            "@context": "https://www.w3.org/ns/activitystreams",
            "type": "Follow",
            "actor": "https://alice.pod/profile/card#me",
            "object": "https://my.pod/profile/card#me"
        });
        const mockOfferNotif = JSON.stringify({
            "@context": "https://www.w3.org/ns/activitystreams",
            "type": "Offer",
            "actor": "https://doctor.pod/profile/card#me",
            "object": { "content": "Medical Access Request" }
        });

        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getContainedResourceUrlAll as any).mockReturnValue(mockUrls);
        (solidClient.getFile as any)
            .mockResolvedValueOnce({ text: async () => mockFollowNotif })
            .mockResolvedValueOnce({ text: async () => mockOfferNotif });

        const notifications = await fetchNotifications(mockInboxUrl, mockFetch);

        expect(notifications).toHaveLength(2);
        expect(notifications[0].type).toBe('Follow');
        expect(notifications[1].type).toBe('Offer');
        expect(notifications[0].actor).toBe('https://alice.pod/profile/card#me');
    });

    it('handles parsing errors gracefully', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getContainedResourceUrlAll as any).mockReturnValue(['https://pod.example/inbox/bad.jsonld']);
        (solidClient.getFile as any).mockResolvedValue({ text: async () => 'invalid json' });

        const notifications = await fetchNotifications(mockInboxUrl, mockFetch);
        expect(notifications).toHaveLength(0);
    });

    it('dismisses notifications correctly', async () => {
        (solidClient.deleteFile as any).mockResolvedValue({});
        const success = await dismissNotification('https://pod.example/inbox/1', mockFetch);
        expect(success).toBe(true);
        expect(solidClient.deleteFile).toHaveBeenCalledWith('https://pod.example/inbox/1', { fetch: mockFetch });
    });
});

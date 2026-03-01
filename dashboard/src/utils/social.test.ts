import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchFollowing, fetchPosts, aggregateFeed, repost, createPost, followWebID, updateProfile } from './social';
import * as solidClient from "@inrupt/solid-client";

vi.mock("@inrupt/solid-client", () => ({
    getSolidDataset: vi.fn(),
    getThing: vi.fn(),
    getUrlAll: vi.fn(),
    getContainedResourceUrlAll: vi.fn(),
    getStringNoLocale: vi.fn(),
    getDatetime: vi.fn(),
    createThing: vi.fn(),
    setThing: vi.fn(),
    setStringNoLocale: vi.fn(),
    setDatetime: vi.fn(),
    saveSolidDatasetAt: vi.fn(),
    asUrl: vi.fn(),
    addUrl: vi.fn(),
    setUrl: vi.fn(),
    addStringNoLocale: vi.fn(),
    createSolidDataset: vi.fn(),
}));

describe('Social Utils', () => {
    const mockWebID = 'https://pod.example/profile/card#me';
    const mockFetch = vi.fn() as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fetches following list correctly', async () => {
        const mockFollowing = [
            'https://alice.pod/profile/card#me',
            'https://bob.pod/profile/card#me'
        ];
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.getUrlAll as any).mockReturnValue(mockFollowing);

        const following = await fetchFollowing(mockWebID, mockFetch);

        expect(following).toEqual(mockFollowing);
    });

    it('fetches posts from a WebID', async () => {
        const mockPostUrls = [
            'https://alice.pod/posts/post1',
            'https://alice.pod/posts/post2'
        ];
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getContainedResourceUrlAll as any).mockReturnValue(mockPostUrls);
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.getStringNoLocale as any).mockReturnValue('Hello World');
        (solidClient.getDatetime as any).mockReturnValue(new Date('2026-03-01T10:00:00Z'));

        const posts = await fetchPosts('https://alice.pod/posts/', mockFetch);

        expect(posts).toHaveLength(2);
        expect(posts[0].content).toBe('Hello World');
        expect(posts[0].author).toBe('https://alice.pod/posts/');
    });

    it('aggregates and sorts feed correctly', async () => {
        const posts = [
            { id: '1', content: 'Old', author: 'A', date: '2026-02-28', url: 'u1' },
            { id: '2', content: 'New', author: 'B', date: '2026-03-01', url: 'u2' }
        ];

        const feed = aggregateFeed([posts]);

        expect(feed[0].content).toBe('New'); // Sorted by date desc
        expect(feed[1].content).toBe('Old');
    });

    it('reposts content correctly', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.createThing as any).mockReturnValue({});
        (solidClient.setThing as any).mockReturnValue({});
        (solidClient.saveSolidDatasetAt as any).mockResolvedValue({});

        const success = await repost(
            'https://my.pod/posts/',
            { id: '1', content: 'Re: Hello', author: 'A', date: '2026-03-01', url: 'u1' },
            mockFetch
        );

        expect(success).toBe(true);
        expect(solidClient.saveSolidDatasetAt).toHaveBeenCalled();
    });

    it('creates a post correctly', async () => {
        (solidClient.createSolidDataset as any).mockReturnValue({});
        (solidClient.createThing as any).mockReturnValue({});
        (solidClient.setThing as any).mockReturnValue({});
        (solidClient.saveSolidDatasetAt as any).mockResolvedValue({});

        const success = await createPost('https://my.pod/posts/', 'Hello World', mockFetch);

        expect(success).toBe(true);
        expect(solidClient.saveSolidDatasetAt).toHaveBeenCalled();
    });

    it('follows a WebID and sends notification', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.addUrl as any).mockReturnValue({});
        (solidClient.setThing as any).mockReturnValue({});
        (solidClient.saveSolidDatasetAt as any).mockResolvedValue({});
        (solidClient.getUrl as any).mockReturnValue('https://other.pod/inbox/');
        mockFetch.mockResolvedValue({ ok: true });

        const success = await followWebID('https://my.pod/profile/card#me', 'https://other.pod/profile/card#me', mockFetch);

        expect(success).toBe(true);
        expect(solidClient.saveSolidDatasetAt).toHaveBeenCalled();
        expect(mockFetch).toHaveBeenCalledWith('https://other.pod/inbox/', expect.objectContaining({
            method: 'POST',
            body: expect.stringContaining('"type":"Follow"')
        }));
    });

    it('updates profile correctly', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.setStringNoLocale as any).mockReturnValue({});
        (solidClient.setThing as any).mockReturnValue({});
        (solidClient.saveSolidDatasetAt as any).mockResolvedValue({});

        const success = await updateProfile(
            'https://my.pod/profile/card#me',
            { name: 'New Name', bio: 'New Bio' },
            mockFetch
        );

        expect(success).toBe(true);
        expect(solidClient.saveSolidDatasetAt).toHaveBeenCalled();
    });
});


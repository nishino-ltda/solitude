import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readAIConsent, writeAIConsent } from './ai';
import * as solidClient from "@inrupt/solid-client";

vi.mock("@inrupt/solid-client", () => ({
    getSolidDataset: vi.fn(),
    getThing: vi.fn(),
    getStringNoLocale: vi.fn(),
    setThing: vi.fn(),
    setStringNoLocale: vi.fn(),
    saveSolidDatasetAt: vi.fn(),
    createThing: vi.fn(),
    asUrl: vi.fn(),
}));

describe('AI Consent Utils', () => {
    const mockUrl = 'https://pod.example/data/photo.jpg';
    const mockFetch = vi.fn() as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('reads AI consent correctly', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.getStringNoLocale as any).mockImplementation((thing: any, pred: string) => {
            if (pred.includes('allowTraining')) return 'true';
            if (pred.includes('allowGeneration')) return 'false';
            return null;
        });

        const consent = await readAIConsent(mockUrl, mockFetch);

        expect(consent.training).toBe(true);
        expect(consent.generation).toBe(false);
    });

    it('writes AI consent correctly', async () => {
        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getThing as any).mockReturnValue({});
        (solidClient.setStringNoLocale as any).mockReturnValue({});
        (solidClient.setThing as any).mockReturnValue({});
        (solidClient.saveSolidDatasetAt as any).mockResolvedValue({});

        const success = await writeAIConsent(mockUrl, {
            training: true,
            generation: true,
            commercial: false,
            attribution: true
        }, mockFetch);

        expect(success).toBe(true);
        expect(solidClient.saveSolidDatasetAt).toHaveBeenCalled();
    });

    it('returns default consent on error', async () => {
        (solidClient.getSolidDataset as any).mockRejectedValue(new Error('Fail'));
        const consent = await readAIConsent(mockUrl, mockFetch);
        expect(consent.training).toBe(false);
    });
});

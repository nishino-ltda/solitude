import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchFHIRResources, verifyFHIRPayload, approveFHIRResource } from './fhir';
import * as solidClient from "@inrupt/solid-client";

vi.mock("@inrupt/solid-client", () => ({
    getSolidDataset: vi.fn(),
    getContainedResourceUrlAll: vi.fn(),
    getFile: vi.fn(),
    saveFileInContainer: vi.fn(),
    deleteFile: vi.fn(),
}));

describe('FHIR Utils', () => {
    const mockContainerUrl = 'https://pod.example/fhir/';
    const mockFetch = vi.fn() as any;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fetches and maps resources correctly', async () => {
        const mockUrls = [
            'https://pod.example/fhir/resource1.json',
            'https://pod.example/fhir/resource2.json'
        ];

        (solidClient.getSolidDataset as any).mockResolvedValue({});
        (solidClient.getContainedResourceUrlAll as any).mockReturnValue(mockUrls);

        const resources = await fetchFHIRResources(mockContainerUrl, mockFetch);

        expect(resources).toHaveLength(2);
        expect(resources[0].id).toBe('resource1.json');
        expect(resources[1].url).toBe(mockUrls[1]);
        expect(solidClient.getSolidDataset).toHaveBeenCalledWith(mockContainerUrl, { fetch: mockFetch });
    });

    it('returns empty array on error', async () => {
        (solidClient.getSolidDataset as any).mockRejectedValue(new Error('Network error'));
        const resources = await fetchFHIRResources(mockContainerUrl, mockFetch);
        expect(resources).toEqual([]);
    });

    it('verifies valid FHIR payloads', async () => {
        const validBlob = new Blob(['{"resourceType":"Patient", "signature":"xyz"}'], { type: 'application/json' });
        const invalidBlob = new Blob(['{"resourceType":"Patient"}'], { type: 'application/json' });

        expect(await verifyFHIRPayload(validBlob as any)).toBe(true);
        expect(await verifyFHIRPayload(invalidBlob as any)).toBe(false);
    });

    it('approves and moves resources correctly', async () => {
        (solidClient.getFile as any).mockResolvedValue(new Blob(['data'], { type: 'application/json' }));
        (solidClient.saveFileInContainer as any).mockResolvedValue({});
        (solidClient.deleteFile as any).mockResolvedValue({});

        const success = await approveFHIRResource(
            'https://pod.example/inbox/rec1.json',
            'https://pod.example/health/',
            mockFetch
        );

        expect(success).toBe(true);
        expect(solidClient.getFile).toHaveBeenCalled();
        expect(solidClient.saveFileInContainer).toHaveBeenCalled();
        expect(solidClient.deleteFile).toHaveBeenCalled();
    });
});

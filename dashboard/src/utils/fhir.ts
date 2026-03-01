import {
    getSolidDataset,
    getContainedResourceUrlAll,
    getFile,
    saveFileInContainer,
    deleteFile
} from "@inrupt/solid-client";

export interface FHIRResource {
    id: string;
    type: string;
    name: string;
    date: string;
    status: string;
    value?: string;
    url: string;
}

/**
 * Fetches FHIR resources from a given container in the Pod.
 */
export async function fetchFHIRResources(
    containerUrl: string,
    fetch: typeof global.fetch
): Promise<FHIRResource[]> {
    try {
        const dataset = await getSolidDataset(containerUrl, { fetch });
        const memberUrls = getContainedResourceUrlAll(dataset);

        return memberUrls.map(url => ({
            id: url.split('/').pop() || '',
            type: 'Resource',
            name: url.split('/').pop() || '',
            date: new Date().toISOString().split('T')[0],
            status: 'Stored',
            url
        }));
    } catch (error) {
        console.error("Error fetching FHIR resources:", error);
        return [];
    }
}

/**
 * Verifies a FHIR payload's signature (Mock implementation)
 * UC3.1: Ingestão Externa Não Solicitada
 */
export async function verifyFHIRPayload(file: File | Blob): Promise<boolean> {
    // In a real scenario, we'd check JWS or Linked Data Proofs
    const text = await file.text();
    return text.includes('"signature"');
}

/**
 * Moves a verified payload from Inbox to the official Health Record folder.
 * UC3.2: Verificação e Aprovação de Laudo
 */
export async function approveFHIRResource(
    inboxUrl: string,
    targetContainerUrl: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const file = await getFile(inboxUrl, { fetch });
        const fileName = inboxUrl.split('/').pop() || 'health-record.json';

        await saveFileInContainer(targetContainerUrl, file, {
            slug: fileName,
            fetch
        });

        await deleteFile(inboxUrl, { fetch });
        return true;
    } catch (error) {
        console.error("Failed to approve FHIR resource:", error);
        return false;
    }
}

import {
    getSolidDatasetWithAcl,
    getContainedResourceUrlAll,
    getFile,
    saveFileInContainer,
    deleteFile,
    getResourceAcl,
    getFallbackAcl,
    hasResourceAcl,
    hasFallbackAcl,
    createAcl,
    createAclFromFallbackAcl,
    setAgentResourceAccess,
    saveAclFor,
    getThing,
    getUrl,
    getSolidDataset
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

        const resources: FHIRResource[] = [];
        for (const url of memberUrls) {
            const fileName = url.split('/').pop() || '';
            // Basic type detection from filename or default to 'Resource'
            let type = 'Resource';
            if (fileName.toLowerCase().includes('patient')) type = 'Patient';
            else if (fileName.toLowerCase().includes('observation')) type = 'Observation';
            else if (fileName.toLowerCase().includes('report')) type = 'DiagnosticReport';
            else if (fileName.toLowerCase().includes('condition')) type = 'Condition';

            resources.push({
                id: fileName,
                type,
                name: fileName.replace('.json', '').replace(/-/g, ' '),
                date: new Date().toISOString().split('T')[0],
                status: containerUrl.includes('inbox') ? 'Pending Approval' : 'Stored',
                url
            });
        }
        return resources;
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

/**
 * Grants access to a specific agent (WebID) for a container or resource.
 * UC3.5: Concessão e Revogação
 */
export async function grantAccess(
    resourceUrl: string,
    agentWebId: string,
    access: { read: boolean; append: boolean; write: boolean; control: boolean },
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const dataset = await getSolidDatasetWithAcl(resourceUrl, { fetch });
        let acl;
        if (hasResourceAcl(dataset)) {
            acl = getResourceAcl(dataset);
        } else if (hasFallbackAcl(dataset)) {
            acl = createAclFromFallbackAcl(dataset);
        } else {
            acl = createAcl(dataset);
        }

        const updatedAcl = setAgentResourceAccess(acl, agentWebId, access);
        await saveAclFor(dataset, updatedAcl, { fetch });
        return true;
    } catch (error) {
        console.error(`Error granting access to ${agentWebId} for ${resourceUrl}:`, error);
        return false;
    }
}

/**
 * Revokes all access for a specific agent (WebID).
 * UC3.5: Concessão e Revogação
 */
export async function revokeAccess(
    resourceUrl: string,
    agentWebId: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    // Granting empty access effectively revokes it in most cases
    return grantAccess(resourceUrl, agentWebId, { read: false, append: false, write: false, control: false }, fetch);
}

/**
 * Sends an LDN request for medical access to another user's inbox.
 * UC3.4: Solicitação de Acesso Médico
 */
export async function requestMedicalAccess(
    myWebId: string,
    targetWebId: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const targetProfileDataset = await getSolidDataset(targetWebId, { fetch });
        const targetProfile = getThing(targetProfileDataset, targetWebId);
        if (!targetProfile) return false;

        const inboxUrl = getUrl(targetProfile, "http://www.w3.org/ns/ldp#inbox");
        if (!inboxUrl) return false;

        const notification = {
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": `urn:uuid:${crypto.randomUUID()}`,
            "type": "Offer",
            "actor": myWebId,
            "object": {
                "type": "Note",
                "content": "Medical Access Request for FHIR Records"
            },
            "target": targetWebId,
            "published": new Date().toISOString()
        };

        const response = await fetch(inboxUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/ld+json' },
            body: JSON.stringify(notification)
        });

        return response.ok;
    } catch (error) {
        console.error("Error requesting medical access:", error);
        return false;
    }
}

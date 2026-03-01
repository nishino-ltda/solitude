import {
    getSolidDataset,
    getThing,
    getStringNoLocale,
    setThing,
    setStringNoLocale,
    saveSolidDatasetAt,
    createThing,
    asUrl
} from "@inrupt/solid-client";
import { RDF, SCHEMA_INRUPT } from "@inrupt/vocab-common-rdf";

export interface AIConsent {
    training: boolean;
    generation: boolean;
    commercial: boolean;
    attribution: boolean;
}

// Custom vocabulary for cc:Signals (simplified)
const CC_SIGNALS = "https://creativecommons.org/ns/ai#";
const PREF_TRAINING = `${CC_SIGNALS}allowTraining`;
const PREF_GENERATION = `${CC_SIGNALS}allowGeneration`;

/**
 * Reads AI Consent preferences from a resource's metadata.
 */
export async function readAIConsent(
    resourceUrl: string,
    fetch: typeof global.fetch
): Promise<AIConsent> {
    try {
        const dataset = await getSolidDataset(resourceUrl, { fetch });
        const thing = getThing(dataset, resourceUrl);

        if (!thing) return defaultConsent();

        return {
            training: getStringNoLocale(thing, PREF_TRAINING) === 'true',
            generation: getStringNoLocale(thing, PREF_GENERATION) === 'true',
            commercial: false, // Placeholder
            attribution: true, // Placeholder
        };
    } catch (error) {
        console.error("Error reading AI consent:", error);
        return defaultConsent();
    }
}

/**
 * Writes AI Consent preferences to a resource's metadata.
 */
export async function writeAIConsent(
    resourceUrl: string,
    consent: AIConsent,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        let dataset = await getSolidDataset(resourceUrl, { fetch });
        let thing = getThing(dataset, resourceUrl) || createThing({ url: resourceUrl });

        thing = setStringNoLocale(thing, PREF_TRAINING, String(consent.training));
        thing = setStringNoLocale(thing, PREF_GENERATION, String(consent.generation));

        dataset = setThing(dataset, thing);
        await saveSolidDatasetAt(resourceUrl, dataset, { fetch });
        return true;
    } catch (error) {
        console.error("Error writing AI consent:", error);
        return false;
    }
}

function defaultConsent(): AIConsent {
    return {
        training: false,
        generation: false,
        commercial: false,
        attribution: true,
    };
}

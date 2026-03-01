import {
    getSolidDataset,
    getThing,
    getUrlAll,
    getContainedResourceUrlAll,
    getStringNoLocale,
    getDatetime,
    createThing,
    setThing,
    setStringNoLocale,
    setDatetime,
    saveSolidDatasetAt,
    asUrl,
    addUrl,
    setUrl,
    addStringNoLocale,
    createSolidDataset,
    deleteFile,
    getUrl
} from "@inrupt/solid-client";
import { FOAF, SCHEMA_INRUPT, DCTERMS, VCARD } from "@inrupt/vocab-common-rdf";

export interface Post {
    id: string;
    content: string;
    author: string;
    date: string;
    url: string;
}

/**
 * Fetches the list of WebIDs the user is following.
 */
export async function fetchFollowing(
    webId: string,
    fetch: typeof global.fetch
): Promise<string[]> {
    try {
        const profileDataset = await getSolidDataset(webId, { fetch });
        const profile = getThing(profileDataset, webId);
        if (!profile) return [];

        // FOAF.knows is commonly used to link to other WebIDs
        return getUrlAll(profile, FOAF.knows);
    } catch (error) {
        console.error("Error fetching following:", error);
        return [];
    }
}

/**
 * Fetches posts from a specific container (e.g., a user's public posts).
 */
export async function fetchPosts(
    containerUrl: string,
    fetch: typeof global.fetch
): Promise<Post[]> {
    try {
        const dataset = await getSolidDataset(containerUrl, { fetch });
        const postUrls = getContainedResourceUrlAll(dataset);

        const posts: Post[] = [];
        for (const url of postUrls) {
            const postThing = getThing(dataset, url);
            if (postThing) {
                posts.push({
                    id: url.split('/').pop() || '',
                    content: getStringNoLocale(postThing, SCHEMA_INRUPT.text) || '',
                    author: containerUrl, // Simplified
                    date: getDatetime(postThing, DCTERMS.created)?.toISOString() || new Date().toISOString(),
                    url: url
                });
            }
        }
        return posts;
    } catch (error) {
        console.error(`Error fetching posts from ${containerUrl}:`, error);
        return [];
    }
}

/**
 * Aggregates posts from multiple sources and sorts them by date.
 */
export function aggregateFeed(allPosts: Post[][]): Post[] {
    return allPosts.flat().sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

/**
 * Reposts/Boosts a post to the user's post container.
 */
export async function repost(
    targetContainerUrl: string,
    originalPost: Post,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const postUrl = `${targetContainerUrl}${Date.now()}`;
        let dataset = createThing({ url: postUrl });

        dataset = setStringNoLocale(dataset, SCHEMA_INRUPT.text, `RT: ${originalPost.content}`);
        dataset = setDatetime(dataset, DCTERMS.created, new Date());
        dataset = setStringNoLocale(dataset, SCHEMA_INRUPT.identifier, originalPost.url);

        const finalDataset = setThing(getSolidDataset(targetContainerUrl, { fetch }) as any, dataset);
        await saveSolidDatasetAt(postUrl, finalDataset as any, { fetch });

        return true;
    } catch (error) {
        console.error("Error reposting:", error);
        return false;
    }
}
/**
 * Creates a new post in the user's post container.
 */
export async function createPost(
    containerUrl: string,
    content: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const postUrl = `${containerUrl}${Date.now()}`;
        let postThing = createThing({ url: postUrl });

        postThing = setStringNoLocale(postThing, SCHEMA_INRUPT.text, content);
        postThing = setDatetime(postThing, DCTERMS.created, new Date());

        let dataset = createSolidDataset();
        dataset = setThing(dataset, postThing);

        await saveSolidDatasetAt(postUrl, dataset, { fetch });
        return true;
    } catch (error) {
        console.error("Error creating post:", error);
        return false;
    }
}

/**
 * Adds a WebID to the user's following list (foaf:knows).
 */
export async function followWebID(
    myWebId: string,
    targetWebId: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        let profileDataset = await getSolidDataset(myWebId, { fetch });
        let profile = getThing(profileDataset, myWebId);

        if (!profile) return false;

        profile = addUrl(profile, FOAF.knows, targetWebId);
        profileDataset = setThing(profileDataset, profile);

        await saveSolidDatasetAt(myWebId, profileDataset, { fetch });

        // Proactive LDN Notification
        await notifyFollow(myWebId, targetWebId, fetch);

        return true;
    } catch (error) {
        console.error("Error following WebID:", error);
        return false;
    }
}

/**
 * Sends an LDN notification to the target WebID's inbox.
 */
export async function notifyFollow(
    myWebId: string,
    targetWebId: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        const targetProfileDataset = await getSolidDataset(targetWebId, { fetch });
        const targetProfile = getThing(targetProfileDataset, targetWebId);
        if (!targetProfile) return false;

        const inboxUrl = getUrl(targetProfile, "http://www.w3.org/ns/ldp#inbox");
        if (!inboxUrl) {
            console.warn(`No inbox found for ${targetWebId}`);
            return false;
        }

        const notification = {
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": `urn:uuid:${crypto.randomUUID()}`,
            "type": "Follow",
            "actor": myWebId,
            "object": targetWebId,
            "published": new Date().toISOString()
        };

        const response = await fetch(inboxUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/ld+json' },
            body: JSON.stringify(notification)
        });

        return response.ok;
    } catch (error) {
        console.error("Error sending follow notification:", error);
        return false;
    }
}

/**
 * Updates basic profile information.
 */
export async function updateProfile(
    webId: string,
    profileData: { name?: string; bio?: string; avatar?: string },
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        let profileDataset = await getSolidDataset(webId, { fetch });
        let profile = getThing(profileDataset, webId);

        if (!profile) return false;

        if (profileData.name) {
            profile = setStringNoLocale(profile, FOAF.name, profileData.name);
        }
        if (profileData.bio) {
            profile = setStringNoLocale(profile, VCARD.note, profileData.bio);
        }
        if (profileData.avatar) {
            profile = setUrl(profile, VCARD.hasPhoto, profileData.avatar);
        }

        profileDataset = setThing(profileDataset, profile);
        await saveSolidDatasetAt(webId, profileDataset, { fetch });
        return true;
    } catch (error) {
        console.error("Error updating profile:", error);
        return false;
    }
}

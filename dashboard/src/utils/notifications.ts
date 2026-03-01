import {
    getSolidDataset,
    getContainedResourceUrlAll,
    getFile,
    deleteFile,
    getThing,
    getUrl
} from "@inrupt/solid-client";

export interface LDNNotification {
    id: string;
    url: string;
    type: 'Follow' | 'Offer' | 'Unknown';
    actor: string;
    object?: string;
    published?: string;
    summary?: string;
}

/**
 * Fetches all notifications from a user's inbox.
 */
export async function fetchNotifications(
    inboxUrl: string,
    fetch: typeof global.fetch
): Promise<LDNNotification[]> {
    try {
        const dataset = await getSolidDataset(inboxUrl, { fetch });
        const notificationUrls = getContainedResourceUrlAll(dataset);

        const notifications: LDNNotification[] = [];
        for (const url of notificationUrls) {
            try {
                const file = await getFile(url, { fetch });
                const text = await file.text();
                const json = JSON.parse(text);

                notifications.push({
                    id: json.id || url.split('/').pop(),
                    url: url,
                    type: json.type === 'Follow' ? 'Follow' : (json.type === 'Offer' ? 'Offer' : 'Unknown'),
                    actor: json.actor,
                    object: json.object,
                    published: json.published,
                    summary: json.summary || (json.object && typeof json.object === 'object' ? json.object.content : undefined)
                });
            } catch (err) {
                console.error(`Failed to parse notification at ${url}:`, err);
            }
        }
        return notifications;
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return [];
    }
}

/**
 * Deletes a notification from the inbox.
 */
export async function dismissNotification(
    notificationUrl: string,
    fetch: typeof global.fetch
): Promise<boolean> {
    try {
        await deleteFile(notificationUrl, { fetch });
        return true;
    } catch (error) {
        console.error(`Failed to dismiss notification ${notificationUrl}:`, error);
        return false;
    }
}

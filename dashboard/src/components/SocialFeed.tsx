import React, { useEffect, useState } from 'react';
import { useSolid } from '../SolidContext';
import { MessageSquare, Repeat2, User, Loader2, Send, UserPlus } from 'lucide-react';
import { fetchFollowing, fetchPosts, aggregateFeed, repost, Post, createPost, followWebID } from '../utils/social';

const SocialFeed: React.FC = () => {
    const { session } = useSolid();
    const [feed, setFeed] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [newPostContent, setNewPostContent] = useState('');
    const [newFollowWebId, setNewFollowWebId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadFeed = async () => {
            if (!session.info.webId) return;
            setLoading(true);
            try {
                const following = await fetchFollowing(session.info.webId, session.fetch);

                // For each followed WebID, we assume a standard /public/posts/ container
                // In a real Solid app, we'd discover this via the Type Index or specific predicates
                const allPostsPromises = following.map(webId => {
                    const podUrl = new URL(webId).origin;
                    return fetchPosts(`${podUrl}/public/posts/`, session.fetch);
                });

                const results = await Promise.all(allPostsPromises);
                setFeed(aggregateFeed(results));
            } catch (err) {
                console.error("Failed to load feed:", err);
                setError("Could not load social feed. Make sure your connections have public post folders.");
            } finally {
                setLoading(false);
            }
        };

        loadFeed();
    }, [session]);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session.info.webId || !newPostContent.trim()) return;
        setSubmitting(true);
        const podUrl = new URL(session.info.webId).origin;
        const success = await createPost(`${podUrl}/public/posts/`, newPostContent, session.fetch);
        if (success) {
            setNewPostContent('');
            // Refresh feed
            const following = await fetchFollowing(session.info.webId!, session.fetch);
            const allPostsPromises = following.map(webId => {
                const podUrl = new URL(webId).origin;
                return fetchPosts(`${podUrl}/public/posts/`, session.fetch);
            });
            const results = await Promise.all(allPostsPromises);
            setFeed(aggregateFeed(results));
        } else {
            alert("Failed to create post.");
        }
        setSubmitting(false);
    };

    const handleFollow = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session.info.webId || !newFollowWebId.trim()) return;
        setSubmitting(true);
        const success = await followWebID(session.info.webId, newFollowWebId, session.fetch);
        if (success) {
            setNewFollowWebId('');
            alert(`Now following ${newFollowWebId}`);
            // In a real app, we'd trigger a reload here too
        } else {
            alert("Failed to follow WebID.");
        }
        setSubmitting(false);
    };

    const handleRepost = async (post: Post) => {
        if (!session.info.webId) return;
        const podUrl = new URL(session.info.webId).origin;
        const success = await repost(`${podUrl}/public/posts/`, post, session.fetch);
        if (success) {
            alert("Reposted successfully!");
        } else {
            alert("Failed to repost.");
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                <p>Aggregating your decentralized feed...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 p-6 rounded-xl border border-red-100 text-red-700">
                <p>{error}</p>
            </div>
        );
    }

    if (feed.length === 0 && !loading) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Profile Controls */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <form onSubmit={handleFollow} className="flex gap-2" aria-label="Follow a new WebID">
                        <div className="relative flex-1">
                            <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
                            <input
                                type="text"
                                value={newFollowWebId}
                                onChange={(e) => setNewFollowWebId(e.target.value)}
                                placeholder="Follow WebID (https://...)"
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
                                aria-label="WebID to follow"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium text-xs sm:text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                        >
                            {submitting ? 'Following...' : 'Follow'}
                        </button>
                    </form>
                </div>

                {/* Create Post */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <form onSubmit={handleCreatePost} className="space-y-4" aria-label="Create a new post">
                        <textarea
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            placeholder="What's on your mind? (Publishing to your Pod)"
                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all resize-none h-24"
                            aria-label="Post content"
                        />
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting || !newPostContent.trim()}
                                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                                aria-label="Publish post to your pod"
                            >
                                <Send className="w-4 h-4" aria-hidden="true" />
                                {submitting ? 'Posting...' : 'Post'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-gray-500">
                    <User className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p className="font-medium text-gray-900">Your feed is empty</p>
                    <p className="text-sm">Follow other WebIDs to see their updates here.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Profile Controls */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <form onSubmit={handleFollow} className="flex gap-2">
                    <div className="relative flex-1">
                        <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={newFollowWebId}
                            onChange={(e) => setNewFollowWebId(e.target.value)}
                            placeholder="Follow WebID (https://...)"
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium text-xs sm:text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                        Follow
                    </button>
                </form>
            </div>

            {/* Create Post */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <form onSubmit={handleCreatePost} className="space-y-4">
                    <textarea
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        placeholder="What's on your mind? (Publishing to your Pod)"
                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all resize-none h-24"
                    />
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting || !newPostContent.trim()}
                            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                            <Send className="w-4 h-4" />
                            Post
                        </button>
                    </div>
                </form>
            </div>

            {feed.map((post) => (
                <div key={post.id} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow" role="article">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex-shrink-0 flex items-center justify-center text-indigo-600" aria-hidden="true">
                            <User className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <h3 className="font-semibold text-gray-900 truncate" aria-label={`Author: ${post.author}`}>
                                    {post.author.split('/')[2]}
                                </h3>
                                <span className="text-xs text-gray-400" aria-label={`Posted on ${new Date(post.date).toLocaleDateString()}`}>
                                    {new Date(post.date).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                {post.content}
                            </p>
                            <div className="flex items-center gap-6 text-gray-500">
                                <button className="flex items-center gap-2 hover:text-indigo-600 transition-colors text-sm" aria-label="Reply to this post">
                                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                                    Reply
                                </button>
                                <button
                                    onClick={() => handleRepost(post)}
                                    className="flex items-center gap-2 hover:text-green-600 transition-colors text-sm"
                                    aria-label="Repost this to your pod"
                                >
                                    <Repeat2 className="w-4 h-4" aria-hidden="true" />
                                    Repost
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SocialFeed;

import { session } from "./storage";

// Home feed cache (sessionStorage) so the feed survives navigating away and back
const KEYS = { posts: "cachedPosts", page: "cachedPage", hasMore: "cachedHasMore", scroll: "scrollPosition" };

export const readFeedCache = () => ({
  posts: session.get(KEYS.posts, []),
  page: session.get(KEYS.page, 1),
  hasMore: session.get(KEYS.hasMore, true),
  scroll: session.get(KEYS.scroll, 0),
});

export function writeFeedCache({ posts, page, hasMore }) {
  session.set(KEYS.posts, posts);
  session.set(KEYS.page, page);
  session.set(KEYS.hasMore, hasMore);
}

export const saveFeedScroll = (y) => session.set(KEYS.scroll, y);

export function clearHomeCache() {
  Object.values(KEYS).forEach(session.remove);
}

// A browser refresh should always load a fresh feed; the cache is only for in-app navigation
const [navigationEntry] = globalThis.performance?.getEntriesByType?.("navigation") ?? [];
if (navigationEntry?.type === "reload") clearHomeCache();

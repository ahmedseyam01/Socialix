import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext, BookmarksContext } from "./contexts";
import * as postsApi from "../api/posts";
import { idOf } from "../api/normalize";

/** Server-backed bookmark state, loaded once per login and shared by every PostCard. */
export default function BookmarksContextProvider({ children }) {
  const { isLoggedIn } = useContext(AuthContext);
  const [bookmarkedIds, setBookmarkedIds] = useState(() => new Set());

  useEffect(() => {
    if (!isLoggedIn) return;
    let ignore = false;
    postsApi.getBookmarks().then((result) => {
      if (ignore || !result.success) return;
      setBookmarkedIds(new Set(result.posts.map(idOf)));
    });
    return () => {
      ignore = true;
      setBookmarkedIds(new Set());
    };
  }, [isLoggedIn]);

  const isBookmarked = useCallback((postId) => bookmarkedIds.has(postId), [bookmarkedIds]);

  /** Toggles on the server; returns { ok, bookmarked, message } */
  const toggleBookmark = useCallback(async (postId) => {
    const wasBookmarked = bookmarkedIds.has(postId);
    const apply = (bookmarked) =>
      setBookmarkedIds((current) => {
        const next = new Set(current);
        if (bookmarked) next.add(postId);
        else next.delete(postId);
        return next;
      });

    apply(!wasBookmarked); // optimistic
    const result = await postsApi.toggleBookmark(postId);
    if (!result.success) {
      apply(wasBookmarked);
      return { ok: false, bookmarked: wasBookmarked, message: result.message };
    }
    // Trust the server's answer when it tells us the new state
    const bookmarked = result.bookmarked ?? !wasBookmarked;
    apply(bookmarked);
    return { ok: true, bookmarked };
  }, [bookmarkedIds]);

  const value = useMemo(() => ({ isBookmarked, toggleBookmark }), [isBookmarked, toggleBookmark]);
  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

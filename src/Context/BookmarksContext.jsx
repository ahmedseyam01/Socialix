import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext, BookmarksContext } from "./contexts";
import { bookmarkPostApi, getBookmarksApi, extractBookmarkedPosts } from "../api/posts";

const idOf = (post) => post?._id || post?.id;

/** Server-backed bookmark state, loaded once per login and shared by every PostCard. */
export default function BookmarksContextProvider({ children }) {
  const { isLoggedIn } = useContext(AuthContext);
  const [bookmarkedIds, setBookmarkedIds] = useState(() => new Set());

  useEffect(() => {
    if (!isLoggedIn) return;
    let ignore = false;
    getBookmarksApi().then((response) => {
      if (ignore || response?.success === false) return;
      setBookmarkedIds(new Set(extractBookmarkedPosts(response).map(idOf).filter(Boolean)));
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
    const response = await bookmarkPostApi(postId);
    if (response?.success === false) {
      apply(wasBookmarked);
      return { ok: false, bookmarked: wasBookmarked, message: response.message };
    }
    // Trust the server's answer when it tells us the new state
    const serverState = response?.data?.bookmarked ?? response?.bookmarked;
    const bookmarked = typeof serverState === "boolean" ? serverState : !wasBookmarked;
    apply(bookmarked);
    return { ok: true, bookmarked };
  }, [bookmarkedIds]);

  const value = useMemo(() => ({ isBookmarked, toggleBookmark }), [isBookmarked, toggleBookmark]);
  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

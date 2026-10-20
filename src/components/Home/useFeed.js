import { useCallback, useEffect, useState } from "react";
import * as postsApi from "../../api/posts";
import { useToast } from "../ui/toastContext";
import { readFeedCache, saveFeedScroll, writeFeedCache } from "../../utils/feedCache";

const PAGE_SIZE = 10;

/**
 * The home feed: paged loading, kept in sessionStorage so going to a post and
 * coming back restores the same posts and scroll position.
 */
export default function useFeed() {
  const toast = useToast();
  const [cached] = useState(readFeedCache);
  const [posts, setPosts] = useState(cached.posts);
  const [page, setPage] = useState(cached.page);
  const [hasMore, setHasMore] = useState(cached.hasMore);
  const [isLoading, setIsLoading] = useState(cached.posts.length === 0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    writeFeedCache({ posts, page, hasMore });
  }, [posts, page, hasMore]);

  /** Put a loaded page into state: page 1 replaces the feed, later pages append */
  const applyPage = useCallback(
    (pageNumber, result) => {
      if (result.success) {
        setPosts((current) => {
          const base = pageNumber === 1 ? [] : current;
          const seen = new Set(base.map((post) => post._id));
          return [...base, ...result.posts.filter((post) => !seen.has(post._id))];
        });
        setPage(pageNumber);
        setHasMore(result.posts.length >= PAGE_SIZE);
        setError(null);
      } else if (pageNumber === 1) {
        setError(result.message || "Couldn't load posts.");
      } else {
        toast.error(result.message || "Couldn't load more posts.");
      }
      setIsLoading(false);
      setIsLoadingMore(false);
    },
    [toast]
  );

  const loadPage = async (pageNumber) => applyPage(pageNumber, await postsApi.getPosts(PAGE_SIZE, pageNumber));

  // First visit: load page 1. Coming back: restore the scroll position instead.
  useEffect(() => {
    let ignore = false;
    if (cached.posts.length === 0) {
      postsApi.getPosts(PAGE_SIZE, 1).then((result) => {
        if (!ignore) applyPage(1, result);
      });
    } else {
      setTimeout(() => window.scrollTo(0, cached.scroll), 150);
    }

    const rememberScroll = () => {
      if (window.scrollY > 0) saveFeedScroll(window.scrollY);
    };
    window.addEventListener("scroll", rememberScroll, { passive: true });
    return () => {
      ignore = true;
      window.removeEventListener("scroll", rememberScroll);
    };
  }, [cached, applyPage]);

  const retry = () => {
    setIsLoading(true);
    setError(null);
    loadPage(1);
  };

  const loadMore = () => {
    setIsLoadingMore(true);
    loadPage(page + 1);
  };

  /** A post the user just published: show it on top, or refetch if the server didn't return it */
  const addPost = (post) => {
    if (post) setPosts((current) => [post, ...current]);
    else loadPage(1);
  };

  return { posts, setPosts, hasMore, isLoading, isLoadingMore, error, retry, loadMore, addPost };
}

import { useCallback, useEffect, useState } from "react";

/**
 * Load data from an api/ function and track loading + error state.
 *
 *   const { data, isLoading, error, reload, setData } =
 *     useApiQuery(() => postsApi.getBookmarks(), (res) => res.posts, []);
 *
 * - `fetcher` returns a result from api/ ({ success, message, ...fields }).
 * - `select` picks what the page needs from a successful result.
 * - `deps` works like useEffect's: the request is sent again when they change.
 * - `setData` updates the loaded data locally (e.g. after a like or delete).
 */
export default function useApiQuery(fetcher, select, deps) {
  const [state, setState] = useState({ data: undefined, error: null, isLoading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetcher().then((result) => {
      if (ignore) return;
      setState(
        result.success
          ? { data: select(result), error: null, isLoading: false }
          : { data: undefined, error: result.message || "Something went wrong. Please try again.", isLoading: false }
      );
    });
    return () => {
      ignore = true;
    };
    // `fetcher` and `select` are usually inline functions; `deps` says when to refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    setAttempt((count) => count + 1);
  }, []);

  const setData = useCallback(
    (update) => setState((current) => ({ ...current, data: typeof update === "function" ? update(current.data) : update })),
    []
  );

  return { ...state, reload, setData };
}

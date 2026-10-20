import { useState } from "react";
import * as commentsApi from "../../../../api/comments";
import { commentIdOf } from "../commentHelpers";

/** Replies of one comment: lazy-loaded the first time they're shown. */
export default function useReplies(comment, postId) {
  const [replies, setReplies] = useState(() => (Array.isArray(comment.replies) ? comment.replies : []));
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  const fetchReplies = async () => {
    setIsLoading(true);
    const result = await commentsApi.getReplies(postId, commentIdOf(comment), 1, 10);
    if (result.success) {
      setReplies(result.replies);
      setHasFetched(true);
    }
    setIsLoading(false);
  };

  const toggleVisible = () => {
    const next = !isVisible;
    setIsVisible(next);
    if (next && !hasFetched) fetchReplies();
  };

  /** After sending a reply: show it, or refetch if the server didn't return it */
  const addReply = (reply) => {
    setIsVisible(true);
    if (reply) setReplies((current) => [...current, reply]);
    else fetchReplies();
  };

  return { replies, setReplies, isVisible, isLoading, toggleVisible, addReply };
}

import { useState } from "react";
import * as usersApi from "../api/users";
import useApiQuery from "./useApiQuery";
import { useToast } from "../components/ui/toastContext";

const matches = (user, query) =>
  !query || user.name?.toLowerCase().includes(query) || user.username?.toLowerCase().includes(query);

/**
 * "People you may know": load, search, and follow (a followed user leaves the list).
 * `refill` loads a replacement after each follow, for short lists like the sidebar's.
 */
export default function useSuggestedUsers(limit, { refill = false } = {}) {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const fetchUsers = () => usersApi.getSuggestedUsers(limit);
  const pickUsers = (result) => result.users.slice(0, limit);
  const { data: users = [], setData: setUsers, isLoading } = useApiQuery(fetchUsers, pickUsers, [limit]);

  const setPending = (userId, isPending) =>
    setPendingIds((current) => {
      const next = new Set(current);
      if (isPending) next.add(userId);
      else next.delete(userId);
      return next;
    });

  const follow = async (userId) => {
    if (pendingIds.has(userId)) return;
    setPending(userId, true);
    const result = await usersApi.toggleFollow(userId);
    setPending(userId, false);

    if (!result.success) {
      toast.error(result.message || "Couldn't follow this user.");
      return;
    }
    setUsers((current) => current.filter((user) => user._id !== userId));
    if (refill) {
      const next = await fetchUsers();
      if (next.success) setUsers(pickUsers(next));
    }
  };

  const query = search.trim().toLowerCase();

  return {
    users,
    visibleUsers: users.filter((user) => matches(user, query)),
    isLoading,
    search,
    setSearch,
    isFollowPending: (userId) => pendingIds.has(userId),
    follow,
  };
}

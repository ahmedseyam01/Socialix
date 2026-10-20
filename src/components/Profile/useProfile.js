import { useContext, useEffect, useState } from "react";
import * as usersApi from "../../api/users";
import { idOf } from "../../api/normalize";
import { AuthContext, DEFAULT_API_AVATAR } from "../../context/contexts";
import { useToast } from "../ui/toastContext";

/**
 * A profile page's data: the user, their posts, and following them.
 * Meant for a page that remounts per user (see Profile.jsx), so it loads once.
 */
export default function useProfile(userId, isOwnProfile) {
  const { userProfile, setUserProfile } = useContext(AuthContext);
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isPostsLoading, setIsPostsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function load() {
      // When the id is already known, load the profile and the posts in parallel
      const knownId = isOwnProfile ? idOf(userProfile) : userId;
      const [profileResult, earlyPosts] = await Promise.all([
        isOwnProfile ? usersApi.getMyProfile() : usersApi.getUserProfile(userId),
        knownId ? usersApi.getUserPosts(knownId) : null,
      ]);
      if (ignore) return;

      if (!profileResult.success || !profileResult.user) {
        setError(profileResult.message || "Couldn't load this profile.");
        return;
      }
      const user = { ...profileResult.user, photo: profileResult.user.photo || DEFAULT_API_AVATAR };
      setProfile(user);
      setIsFollowing(Boolean(profileResult.isFollowing));
      if (isOwnProfile) setUserProfile((current) => ({ ...current, photo: user.photo }));

      const postsResult = earlyPosts ?? (idOf(user) ? await usersApi.getUserPosts(idOf(user)) : null);
      if (ignore) return;
      setPosts(postsResult?.success ? postsResult.posts : []);
      setIsPostsLoading(false);
    }

    load();
    return () => {
      ignore = true;
    };
    // The page remounts per user, so this only needs to run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFollow = async () => {
    if (!profile?._id || isFollowLoading) return;
    setIsFollowLoading(true);
    const result = await usersApi.toggleFollow(profile._id);
    setIsFollowLoading(false);

    if (!result.success) {
      toast.error(result.message || "Couldn't update follow status.");
      return;
    }
    const following = result.following ?? !isFollowing;
    setIsFollowing(following);
    setProfile((current) => ({
      ...current,
      followersCount: result.followersCount ?? Math.max(0, (current.followersCount || 0) + (following ? 1 : -1)),
    }));
  };

  return {
    profile,
    setProfile,
    error,
    isLoading: !profile && !error,
    posts,
    setPosts,
    isPostsLoading,
    isFollowing,
    isFollowLoading,
    toggleFollow,
  };
}

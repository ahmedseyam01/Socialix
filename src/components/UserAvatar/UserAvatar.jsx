import { Avatar, Skeleton } from "@heroui/react";
import { useContext, useState } from "react";
import { AuthContext, DEFAULT_API_AVATAR } from "../../Context/contexts";

/**
 * UserAvatar - Reusable avatar component with automatic image error fallback.
 *
 * @param {object}  user         - user object { _id, id, name, photo }
 * @param {string}  size         - "sm" | "md" | "lg" | "xl" (default: "md")
 * @param {string}  className    - extra classes
 * @param {boolean} showSkeleton - show skeleton while profile is loading
 */
export default function UserAvatar({ user, size = "md", className = "", showSkeleton = false }) {
  const { userProfile, isProfileLoading } = useContext(AuthContext);
  const [failedPhoto, setFailedPhoto] = useState(null);

  const sizeMapping = {
    sm: "w-10 h-10",
    md: "w-11 h-11",
    lg: "w-12 h-12",
    xl: "w-[52px] h-[52px]",
  };
  const currentSizeClass = sizeMapping[size] || sizeMapping.md;

  // Determine if the passed user represents the logged-in user
  const userId = user?._id || user?.id || null;
  const myId = userProfile?._id || userProfile?.id || null;

  const isMe = !user ||
    (!!userId && !!myId && userId === myId) ||
    (!userId && !!userProfile && !!user?.name && user.name === userProfile.name);

  // Derive name and photo
  const displayName = isMe ? (userProfile?.name || user?.name || "User") : (user?.name || "User");
  const displayPhoto = isMe
    ? (userProfile?.photo || user?.photo || DEFAULT_API_AVATAR)
    : (user?.photo || DEFAULT_API_AVATAR);

  // Fall back to the initial only for the URL that actually failed to load
  const finalPhoto = displayPhoto && displayPhoto !== failedPhoto ? displayPhoto : null;

  return (
    <>
      {showSkeleton && isProfileLoading ? (
        <Skeleton className={`rounded-full ${currentSizeClass} shrink-0`} />
      ) : (
        <div className={`${currentSizeClass} shrink-0`}>
          <Avatar
            src={finalPhoto}
            name={displayName.charAt(0).toUpperCase()}
            className={`${showSkeleton ? "w-full h-full" : currentSizeClass} ${className}`}
            isBordered
            color="success"
            imgProps={{
              onError: () => setFailedPhoto(displayPhoto),
            }}
          />
        </div>
      )}
    </>
  );
}

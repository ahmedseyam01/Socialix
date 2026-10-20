import { Link } from "react-router-dom";
import Modal from "../../ui/Modal";
import UserAvatar from "../../UserAvatar/UserAvatar";
import * as postsApi from "../../../api/posts";
import useApiQuery from "../../../hooks/useApiQuery";
import { idOf, profilePath } from "../postHelpers";

/** "Who liked this" list. Mounted only while open, so it fetches fresh every time. */
export default function LikesModal({ postId, likesCount, onClose }) {
  const { data: likers = [], isLoading, error } = useApiQuery(() => postsApi.getPostLikes(postId, 1, 20), (result) => result.users, [postId]);

  return (
    <Modal open onClose={onClose} size="sm" title={`${likesCount} ${likesCount === 1 ? "Like" : "Likes"}`}>
      {isLoading ? (
        <div className="flex justify-center py-10" role="status" aria-label="Loading">
          <i className="fa-solid fa-spinner fa-spin text-primary-ink text-2xl" aria-hidden="true" />
        </div>
      ) : error ? (
        <p role="alert" className="text-center text-red-500 font-bold py-8">
          {error}
        </p>
      ) : likers.length === 0 ? (
        <p className="text-center text-ink-faint font-medium py-8">No likes yet</p>
      ) : (
        <ul className="flex flex-col gap-1 list-none p-0 m-0 max-h-72 overflow-y-auto">
          {likers.map((liker) => (
            <li key={idOf(liker)}>
              <Link
                to={profilePath(liker)}
                onClick={onClose}
                className="flex items-center gap-3.5 hover:bg-surface-muted px-3 py-2.5 rounded-2xl transition-colors no-underline group"
              >
                <UserAvatar user={liker} size="md" />
                <span className="flex flex-col">
                  <span className="font-bold text-ink text-md group-hover:text-primary-ink transition-colors">{liker.name || "Unknown"}</span>
                  {liker.username && <span className="text-ink-faint text-xs font-medium">@{liker.username}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

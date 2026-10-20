import PostCard from "../PostCard/PostCard";
import Loading from "../Loading/Loading";
import { applyPostUpdate } from "../../utils/postList";

/**
 * A list of PostCards that keeps itself in sync: every change a card reports
 * (like, edit, delete, share) is applied to the list through `setPosts`.
 * `applyUpdate` can override how a change is applied (Saved Posts drops unsaved ones).
 */
export default function PostList({ posts, setPosts, isLoading = false, empty = null, applyUpdate = applyPostUpdate, className = "flex flex-col gap-6" }) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Loading />
      </div>
    );
  }
  if (!posts?.length) return empty;

  return (
    <div className={className}>
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onUpdate={(changes) => setPosts((current) => applyUpdate(current, post._id, changes))}
        />
      ))}
    </div>
  );
}

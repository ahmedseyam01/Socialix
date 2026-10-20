import { useContext, useState } from "react";
import PageHeader from "../ui/PageHeader";
import Button from "../ui/Button";
import ErrorState from "../ui/ErrorState";
import EmptyState from "../ui/EmptyState";
import PostComposer from "../PostComposer/PostComposer";
import PostList from "../PostList/PostList";
import useApiQuery from "../../hooks/useApiQuery";
import * as usersApi from "../../api/users";
import { idOf } from "../../api/normalize";
import { AuthContext } from "../../context/contexts";

const newestFirst = (posts) => [...posts].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

/** The logged-in user's posts. Falls back to /profile-data when the id isn't known yet. */
async function fetchMyPosts(myId) {
  let ownerId = myId;
  if (!ownerId) {
    const me = await usersApi.getMyProfile();
    if (!me.success) return me;
    ownerId = idOf(me.user);
  }
  return usersApi.getUserPosts(ownerId);
}

export default function MyPosts() {
  const { userProfile } = useContext(AuthContext);
  const myId = idOf(userProfile);
  const [isCreating, setIsCreating] = useState(false);

  const { data: posts = [], setData: setPosts, isLoading, error, reload } = useApiQuery(
    () => fetchMyPosts(myId),
    (result) => newestFirst(result.posts),
    [myId]
  );

  const handleCreated = (post) => {
    setIsCreating(false);
    if (post) setPosts((current) => [post, ...current]);
    else reload();
  };

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-regular fa-image"
        title="My Posts"
        subtitle="Manage and view all your published posts"
        actions={
          <div className="flex items-center gap-3">
            <span className="bg-primary-soft text-primary-ink px-3.5 py-1.5 rounded-full text-xs font-black border border-primary-line">
              {posts.length} {posts.length === 1 ? "Post" : "Posts"}
            </span>
            <Button size="sm" icon={`fa-solid ${isCreating ? "fa-xmark" : "fa-plus"}`} onClick={() => setIsCreating((open) => !open)}>
              {isCreating ? "Cancel" : "New Post"}
            </Button>
          </div>
        }
      />

      {isCreating && <PostComposer autoFocus onCreated={handleCreated} className="animate-appearance-in" />}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <PostList
          posts={posts}
          setPosts={setPosts}
          isLoading={isLoading}
          empty={
            <EmptyState
              icon="fa-regular fa-image"
              title="No Posts Created Yet"
              text="You haven't published any posts yet. Share your thoughts, photos, and ideas with the community!"
              action={
                <Button size="lg" icon="fa-solid fa-plus" onClick={() => setIsCreating(true)}>
                  Create Your First Post
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}

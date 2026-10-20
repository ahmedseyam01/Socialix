import Button from "../ui/Button";
import PageHeader from "../ui/PageHeader";
import ErrorState from "../ui/ErrorState";
import EmptyState from "../ui/EmptyState";
import PostList from "../PostList/PostList";
import useApiQuery from "../../hooks/useApiQuery";
import * as postsApi from "../../api/posts";
import { applyPostUpdate } from "../../utils/postList";

// Unsaving a post here removes it from the page
const applySavedUpdate = (posts, postId, changes) =>
  changes?.isBookmarked === false ? posts.filter((post) => post._id !== postId) : applyPostUpdate(posts, postId, changes);

export default function SavedPosts() {
  const { data: posts = [], setData: setPosts, isLoading, error, reload } = useApiQuery(postsApi.getBookmarks, (result) => result.posts, []);

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-solid fa-bookmark"
        title="Saved Posts"
        subtitle="Your bookmarked posts saved for later"
        actions={
          <span className="bg-primary-soft text-primary-ink px-3.5 py-1.5 rounded-full text-xs font-black border border-primary-line">
            {posts.length} {posts.length === 1 ? "Post" : "Posts"}
          </span>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <PostList
          posts={posts}
          setPosts={setPosts}
          isLoading={isLoading}
          applyUpdate={applySavedUpdate}
          empty={
            <EmptyState
              icon="fa-regular fa-bookmark"
              title="No Saved Posts Yet"
              text="When you click the bookmark icon on any post, it will be saved here so you can easily find and view it anytime."
              action={
                <Button to="/" size="lg">
                  Explore Feed
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}

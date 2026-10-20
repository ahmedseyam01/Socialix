import Button from "../ui/Button";
import PostComposer from "../PostComposer/PostComposer";
import PostList from "../PostList/PostList";
import useFeed from "./useFeed";

export default function Home() {
  const { posts, setPosts, hasMore, isLoading, isLoadingMore, error, retry, loadMore, addPost } = useFeed();

  return (
    <div className="max-w-full sm:max-w-[760px] mx-auto flex flex-col gap-4 sm:gap-6">
      <PostComposer onCreated={addPost} />

      {error ? (
        <div className="text-center py-20 bg-surface rounded-card border border-red-100 shadow-sm">
          <p className="text-red-500 font-bold">{error}</p>
          <Button variant="secondary" icon="fa-solid fa-rotate-right" className="mt-6" onClick={retry}>
            Try Again
          </Button>
        </div>
      ) : (
        <PostList
          posts={posts}
          setPosts={setPosts}
          isLoading={isLoading}
          className="flex flex-col gap-4 sm:gap-6"
          empty={
            <div className="text-center py-20 bg-surface rounded-card border border-dashed border-line-strong text-ink-faint font-medium">
              No posts available.
            </div>
          }
        />
      )}

      {!isLoading && !error && posts.length > 0 && hasMore && (
        <div className="flex justify-center mt-4 mb-8">
          <Button variant="secondary" size="lg" className="px-12" onClick={loadMore} isLoading={isLoadingMore}>
            {isLoadingMore ? "Loading..." : "View More"}
          </Button>
        </div>
      )}
    </div>
  );
}

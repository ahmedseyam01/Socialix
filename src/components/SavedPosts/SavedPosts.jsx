import { useState, useEffect } from "react";
import Button from "../ui/Button";
import { applyPostUpdate } from "../../utils/postList";
import { Link } from "react-router-dom";
import PostCard from "../PostCard/PostCard";
import PageHeader from "../ui/PageHeader";
import { getBookmarksApi, extractBookmarkedPosts } from "../../api/posts";

export default function SavedPosts() {
  const [savedPosts, setSavedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getBookmarksApi().then((apiRes) => {
      if (ignore) return;
      setSavedPosts(extractBookmarkedPosts(apiRes).filter((p) => p._id || p.id));
      setIsLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-solid fa-bookmark"
        title="Saved Posts"
        subtitle="Your bookmarked posts saved for later"
        actions={<span className="bg-primary-soft text-primary-ink px-3.5 py-1.5 rounded-full text-xs font-black border border-primary-line">{savedPosts.length} {savedPosts.length === 1 ? "Post" : "Posts"}</span>}
      />

      {/* ── Posts Feed or Empty State ── */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="w-full h-64 bg-surface rounded-card shadow-sm border border-line animate-pulse p-6">
              <div className="flex gap-3 items-center mb-4">
                <div className="w-12 h-12 bg-line-strong rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="w-32 h-4 bg-line-strong rounded-lg" />
                  <div className="w-20 h-3 bg-line-strong rounded-lg" />
                </div>
              </div>
              <div className="w-full h-32 bg-surface-muted rounded-xl" />
            </div>
          ))}
        </div>
      ) : savedPosts.length > 0 ? (
        <div className="flex flex-col gap-6">
          {savedPosts.map((post) => (
            <PostCard
              key={post._id || post.id}
              post={post}
              onUpdate={(updatedData) =>
                setSavedPosts((prev) =>
                  updatedData?.isBookmarked === false
                    ? prev.filter((p) => p._id !== post._id)
                    : applyPostUpdate(prev, post._id, updatedData)
                )
              }
            />
          ))}
        </div>
      ) : (
        <div className="bg-surface rounded-3xl shadow-sm border border-line p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-primary-soft text-primary-ink flex items-center justify-center text-3xl mb-4 border border-primary-line">
            <i className="fa-regular fa-bookmark" />
          </div>
          <h3 className="text-xl font-bold text-ink mb-2">No Saved Posts Yet</h3>
          <p className="text-ink-muted text-sm max-w-md mb-6 leading-relaxed">
            When you click the bookmark icon on any post, it will be saved here so you can easily find and view it anytime.
          </p>
          <Button to="/" size="lg">
            Explore Feed
          </Button>
        </div>
      )}
    </div>
  );
}

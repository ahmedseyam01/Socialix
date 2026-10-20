import { useState, useEffect, useContext, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import PostCard from "../PostCard/PostCard";
import PageHeader from "../ui/PageHeader";
import Button from "../ui/Button";
import UserAvatar from "../UserAvatar/UserAvatar";
import { getUserPostsApi, getMyProfileApi } from "../../api/users";
import { createPostApi } from "../../api/posts";
import { applyPostUpdate } from "../../utils/postList";
import { AuthContext } from "../../Context/contexts";

export default function MyPosts() {
  const { userProfile } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [postBody, setPostBody] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);
  const fileInputRef = useRef(null);

  const myId = userProfile?._id || userProfile?.id;

  // No state is set before the requests resolve, so this is safe to call from an effect
  const fetchMyPosts = useCallback(async () => {
    let ownerId = myId;
    if (!ownerId) {
      const profileRes = await getMyProfileApi();
      const userObj = profileRes?.data?.user || profileRes?.user;
      ownerId = userObj?._id || userObj?.id;
    }

    let apiPostsList = [];
    if (ownerId) {
      const res = await getUserPostsApi(ownerId);
      const list = res?.posts || res?.data?.posts || res?.data;
      apiPostsList = Array.isArray(list) ? list : [];
    }

    const finalPosts = apiPostsList.filter((p) => p && (p._id || p.id));
    // Sort newest first
    finalPosts.sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()));

    setPosts(finalPosts);
    setIsLoading(false);
  }, [myId]);

  useEffect(() => {
    fetchMyPosts();
  }, [fetchMyPosts]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
  };

  const handleCreatePostSubmit = async (e) => {
    e.preventDefault();
    if (!postBody.trim() && !selectedImage) return;

    setCreateLoading(true);
    try {
      const res = await createPostApi(postBody.trim(), selectedImage?.file || null);
      if (res?.success === true || res?.message === "success" || res?.post) {
        setPostBody("");
        setSelectedImage(null);
        setIsCreating(false);
        fetchMyPosts();
      }
    } catch (err) {
      console.error("handleCreatePostSubmit error:", err);
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-regular fa-image"
        title="My Posts"
        subtitle="Manage and view all your published posts"
        actions={
          <div className="flex items-center gap-3">
            <span className="bg-primary-soft text-primary-ink px-3.5 py-1.5 rounded-full text-xs font-black border border-primary-line">{posts.length} {posts.length === 1 ? "Post" : "Posts"}</span>
            <Button size="sm" icon={`fa-solid ${isCreating ? "fa-xmark" : "fa-plus"}`} onClick={() => setIsCreating(!isCreating)}>
              {isCreating ? "Cancel" : "New Post"}
            </Button>
          </div>
        }
      />

      {/* ── Post Creation Card ── */}
      {isCreating && (
        <div className="bg-surface rounded-3xl shadow-md border border-primary-line p-6 flex flex-col gap-4 animate-appearance-in">
          <div className="flex items-center gap-3">
            <UserAvatar user={userProfile} size="md" />
            <div>
              <h4 className="font-bold text-ink text-sm">{userProfile?.name || "User"}</h4>
              <p className="text-xs text-ink-faint font-medium">Create a new post</p>
            </div>
          </div>

          <textarea
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full min-h-[100px] bg-surface-muted border border-line rounded-2xl p-4 text-sm font-medium outline-none focus:bg-surface focus:border-primary/30 transition-all resize-none"
          />

          {selectedImage && (
            <div className="relative w-full max-h-48 rounded-xl overflow-hidden border border-line bg-surface-muted">
              <img src={selectedImage.previewUrl} alt="Preview" className="w-full h-48 object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setSelectedImage(null)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-black transition-all border-0 cursor-pointer"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-line">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-xs font-bold text-ink-soft hover:text-primary-ink bg-surface-muted hover:bg-primary-soft px-3.5 py-2 rounded-xl transition-all cursor-pointer border-0"
            >
              <i className="fa-regular fa-image text-base text-primary-ink" />
              Add Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />

            <Button onClick={handleCreatePostSubmit} isLoading={createLoading} disabled={!postBody.trim() && !selectedImage}>
              Publish Post
            </Button>
          </div>
        </div>
      )}

      {/* ── Posts Feed or Empty State ── */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="w-full h-64 bg-surface rounded-card shadow-sm border border-line animate-pulse p-6">
              <div className="flex gap-3 items-center mb-4">
                <div className="w-12 h-12 bg-line-strong rounded-full" />
                <div className="flex flex-col gap-2">
                  <div className="w-32 h-3 bg-line-strong rounded" />
                  <div className="w-20 h-2 bg-line-strong rounded" />
                </div>
              </div>
              <div className="w-full h-32 bg-surface-muted rounded-xl" />
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <PostCard
              key={post._id || post.id}
              post={post}
              onUpdate={(updatedData) => setPosts((prev) => applyPostUpdate(prev, post._id, updatedData))}
            />
          ))}
        </div>
      ) : (
        <div className="bg-surface rounded-3xl shadow-sm border border-line p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-primary-soft text-primary-ink flex items-center justify-center text-3xl mb-4 border border-primary-line">
            <i className="fa-regular fa-image" />
          </div>
          <h3 className="text-xl font-bold text-ink mb-2">No Posts Created Yet</h3>
          <p className="text-ink-muted text-sm max-w-md mb-6 leading-relaxed">
            You haven't published any posts yet. Share your thoughts, photos, and ideas with the community!
          </p>
          <Button size="lg" icon="fa-solid fa-plus" onClick={() => setIsCreating(true)}>
            Create Your First Post
          </Button>
        </div>
      )}
    </div>
  );
}

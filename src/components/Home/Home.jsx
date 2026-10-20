import { useState, useEffect, useContext, useRef, useCallback } from "react";
import Button from "../ui/Button";
import { closeOnEscape } from "../../utils/a11y";
import { Card, Divider } from "@heroui/react";
import EmojiPicker from "emoji-picker-react";

// ── Internal Components ──
import PostCard from "../PostCard/PostCard";
import Loading from "../Loading/Loading";
import UserAvatar from "../UserAvatar/UserAvatar";

// ── Context & Utils ──
import { useToast } from "../ui/toastContext";
import { AuthContext } from "../../Context/contexts";
import { getPosts, createPostApi } from "../../api/posts";

import { getSavedData, setSavedData } from "../../utils/feedCache";
import { applyPostUpdate } from "../../utils/postList";

const PAGE_SIZE = 10;

// Normalize the different response shapes the API may return
function extractPosts(apiResponse) {
  if (Array.isArray(apiResponse?.data?.posts)) return apiResponse.data.posts;
  if (Array.isArray(apiResponse?.posts?.data)) return apiResponse.posts.data;
  const list = apiResponse?.posts || apiResponse?.data;
  return Array.isArray(list) ? list : [];
}

export default function Home() {
  // ── Feed States ──
  const [posts, setPosts] = useState(() => getSavedData("cachedPosts", []));
  const [page, setPage] = useState(() => getSavedData("cachedPage", 1));
  const [hasMore, setHasMore] = useState(() => getSavedData("cachedHasMore", true));
  const [loading, setLoading] = useState(posts.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // ── Create Post States ──
  const [postText, setPostText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null); // { file, previewUrl }
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [posting, setPosting] = useState(false);

  const { userProfile } = useContext(AuthContext);
  const toast = useToast();
  const currentUser = userProfile || { name: "User", photo: "" };
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // ── Keep the feed cached for this tab session ──
  useEffect(() => setSavedData("cachedPosts", posts), [posts]);
  useEffect(() => setSavedData("cachedPage", page), [page]);
  useEffect(() => setSavedData("cachedHasMore", hasMore), [hasMore]);

  // ── Data Fetching ──
  // No state is set before the request resolves, so this is safe to call from an effect
  const fetchPosts = useCallback(async (pageNum) => {
    const apiResponse = await getPosts(PAGE_SIZE, pageNum);
    const isSuccess = apiResponse?.success === true || apiResponse?.message?.toLowerCase() === "success";

    if (isSuccess) {
      const postsArray = extractPosts(apiResponse);
      setHasMore(postsArray.length >= PAGE_SIZE);
      setPosts((previousPosts) => {
        // Page 1 replaces the feed; later pages append
        const base = pageNum === 1 ? [] : previousPosts;
        const ids = new Set(base.map((p) => p._id));
        return [...base, ...postsArray.filter((p) => !ids.has(p._id))];
      });
      setPage(pageNum);
      setErrorMessage(null);
    } else if (pageNum === 1) {
      setErrorMessage(apiResponse?.message || "Error fetching posts");
    } else {
      toast.error(apiResponse?.message || "Couldn't load more posts.");
    }
    setLoading(false);
    setLoadingMore(false);
  }, [toast]);

  // ── Initial Load & Scroll Restoration ──
  const hasCachedPosts = posts.length > 0;
  useEffect(() => {
    if (!hasCachedPosts) {
      fetchPosts(1);
    } else {
      const savedScroll = getSavedData("scrollPosition", 0);
      setTimeout(() => window.scrollTo(0, savedScroll), 150);
    }

    const handleScrollEvent = () => {
      if (window.scrollY > 0) setSavedData("scrollPosition", window.scrollY);
    };
    window.addEventListener("scroll", handleScrollEvent, { passive: true });
    return () => window.removeEventListener("scroll", handleScrollEvent);
    // Runs once on mount: later changes to the cache must not refetch or re-scroll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setErrorMessage(null);
    fetchPosts(1);
  };

  // ── Feed Handlers ──
  const handlePostUpdate = (postId, updatedData) => {
    setPosts((previousPosts) => applyPostUpdate(previousPosts, postId, updatedData));
  };




  const handleViewMore = () => {
    setLoadingMore(true);
    fetchPosts(page + 1);
  };

  // ── Create Post Handlers ──
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.src = evt.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1200;
        let w = img.width, h = img.height;
        if (w > maxDim) { h = Math.round((h * maxDim) / w); w = maxDim; }
        if (h > maxDim) { w = Math.round((w * maxDim) / h); h = maxDim; }
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        setSelectedImage({ file, previewUrl: canvas.toDataURL("image/jpeg", 0.85) });
      };
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be selected again
    e.target.value = "";
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEmojiClick = (emojiData) => {
    const emoji = emojiData.emoji;
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = postText.slice(0, start) + emoji + postText.slice(end);
      setPostText(newText);
      // Put cursor after emoji
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + emoji.length;
        textarea.focus();
      }, 10);
    } else {
      setPostText((prev) => prev + emoji);
    }
    setShowEmojiPicker(false);
  };

  const handleSubmitPost = async () => {
    const trimmedText = postText.trim();
    if (!trimmedText && !selectedImage) return;
    if (posting) return;

    setPosting(true);

    try {
      const res = await createPostApi(trimmedText, selectedImage?.file || null);
      const success = res?.success === true || res?.message?.toLowerCase()?.includes("created");

      if (success) {
        const newPost = res?.data?.post || res?.post;
        // Prepend new post to feed (optimistic update)
        if (newPost) {
          setPosts((prev) => [{ ...newPost, user: currentUser }, ...prev]);
        } else {
          // Fallback: refetch first page
          await fetchPosts(1);
        }
        setPostText("");
        setSelectedImage(null);
        toast.success("Post published successfully! 🎉");
      } else {
        toast.error(res?.message || "Failed to publish post.");
      }
    } catch (err) {
      console.error("Create post failed:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const canPost = (postText.trim().length > 0 || selectedImage !== null) && !posting;

  return <>
    <div className="max-w-full sm:max-w-[760px] mx-auto flex flex-col gap-4 sm:gap-6 px-0 sm:px-0">


      {/* ── Create Post Card ── */}
      <Card className="p-5 bg-surface shadow-sm border border-line rounded-card">
        {/* Avatar + Textarea row */}
        <div className="flex gap-4 items-start mb-4">
          <UserAvatar user={currentUser} size="lg" showSkeleton />
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="What's on your mind?"
              rows={postText.length > 80 || postText.includes("\n") ? 4 : 2}
              className="w-full bg-surface-muted/80 rounded-2xl px-5 py-3.5 text-ink-soft font-medium text-base placeholder:text-ink-faint focus:outline-none focus:bg-surface-muted/60 transition-colors resize-none min-h-[54px] leading-relaxed"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  handleSubmitPost();
                }
              }}
            />
          </div>
        </div>

        {/* Image Preview */}
        {selectedImage && (
          <div className="mb-4 ml-[64px] relative w-fit">
            <div className="relative group rounded-2xl overflow-hidden border-2 border-line shadow-sm">
              <img
                src={selectedImage.previewUrl}
                alt="Selected"
                className="max-h-72 max-w-full object-contain rounded-2xl"
              />
              {/* Remove image overlay */}
              <button
                onClick={removeSelectedImage}
                className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md cursor-pointer"
                title="Remove image" aria-label="Remove image"
              >
                <i className="fa-solid fa-xmark text-sm" />
              </button>
            </div>
            <p className="text-xs text-ink-faint font-bold mt-1.5 flex items-center gap-1">
              <i className="fa-regular fa-image text-primary-ink" />
              Image attached
            </p>
          </div>
        )}

        <Divider className="mb-4 bg-surface-muted/50" />

        {/* Bottom Row: Actions + Post Button */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2 relative">
            {/* Hidden file input */}
            <input
              type="file"
              hidden
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageSelect}
            />

            {/* Photo Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl transition-all text-sm font-bold ${
                selectedImage
                  ? "bg-primary-soft text-primary-ink"
                  : "hover:bg-surface-muted text-ink-muted"
              }`}
            >
              <i className={`fa-regular fa-image text-xl ${selectedImage ? "text-primary-ink" : "text-green-500"}`} />
              <span className="text-md">Photo</span>
            </button>

            {/* Emoji Button */}
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl transition-all font-bold ${
                showEmojiPicker ? "bg-yellow-50 text-yellow-600" : "hover:bg-surface-muted text-ink-muted"
              }`}
            >
              <i className="fa-regular fa-face-smile text-yellow-500 text-xl" />
              <span className="text-md">Emoji</span>
            </button>

            {/* Emoji Picker Modal */}
            {showEmojiPicker && (
              <div
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/10 backdrop-blur-sm"
                onClick={() => setShowEmojiPicker(false)}
                onKeyDown={closeOnEscape(() => setShowEmojiPicker(false))}
                role="dialog"
                aria-label="Emoji picker"
              >
                <div
                  className="shadow-xl rounded-2xl overflow-hidden border-[3px] border-primary/20 animate-appearance-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  <EmojiPicker
                    theme="light"
                    width={360}
                    height={420}
                    onEmojiClick={handleEmojiClick}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Post Button */}
          <Button onClick={handleSubmitPost} disabled={!canPost} isLoading={posting} size="lg" className="px-10">
            {posting ? "Publishing..." : "Post"}
          </Button>
        </div>

        {/* Keyboard shortcut hint */}
        {postText.trim().length > 0 && (
          <p className="text-xs text-ink-faint mt-2 text-right font-medium">
            Press <kbd className="bg-surface-muted px-1.5 py-0.5 rounded text-2xs font-mono">Ctrl+Enter</kbd> to publish
          </p>
        )}
      </Card>

      {/* ── Post Feed Section ── */}
      {loading ? (
        <Loading />
      ) : errorMessage ? (
        <div className="text-center py-20 bg-surface rounded-card border border-red-100 shadow-sm">
          <p className="text-red-500 font-bold">{errorMessage}</p>
          <Button variant="secondary" icon="fa-solid fa-rotate-right" className="mt-6" onClick={handleRetry}>Try Again</Button>
        </div>
      ) : posts.length > 0 ? (
        posts.map((postItem) => (
          <PostCard
            key={postItem._id}
            post={postItem}
            onUpdate={(updatedData) => handlePostUpdate(postItem._id, updatedData)}
          />
        ))
      ) : (
        <div className="text-center py-20 bg-surface rounded-card border border-dashed border-line-strong text-ink-faint font-medium">No posts available.</div>
      )}

      {/* ── Pagination ── */}
      {!loading && posts.length > 0 && hasMore && (
        <div className="flex justify-center mt-4 mb-8">
          <Button variant="secondary" size="lg" className="px-12" onClick={handleViewMore} isLoading={loadingMore}>
            {loadingMore ? "Loading..." : "View More"}
          </Button>
        </div>
      )}
    </div>
  </>;
}

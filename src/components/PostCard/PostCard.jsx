import React, { useState, useEffect, useContext, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardBody, CardFooter, Button, Divider } from "@heroui/react";
import { formatTimeAgo } from "../../utils/timeFormat";
import { AuthContext } from "../../Context/AuthContext";
import UserAvatar from "../UserAvatar/UserAvatar";
import CommentInput from "./CommentInput";
import CommentList from "./CommentList";
import { togglePostLike, getPostLikes, updatePostApi, deletePostApi, sharePostApi, bookmarkPostApi } from "../AllPosts/AllPosts";

export default function PostCard({ post, isSingleView = false, onUpdate }) {
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(isSingleView);
  const [comments, setComments] = useState(post?.comments || []);

  // ── Like State ──
  const { userProfile } = useContext(AuthContext);
  const currentUser = userProfile || { name: "User", photo: "" };
  const currentUserId = currentUser?._id || currentUser?.id;

  // Helper to check if current user liked the post
  const checkIfLiked = (likesArr, uId) => {
    if (!Array.isArray(likesArr) || !uId) return false;
    return likesArr.some((l) => {
      const id = typeof l === "object" && l !== null ? (l._id || l.id) : l;
      return String(id) === String(uId);
    });
  };

  // Derive initial liked state from post.likes array or post.liked boolean
  const isInitiallyLiked =
    post?.liked === true ||
    post?.isLiked === true ||
    checkIfLiked(post?.likes, currentUserId);

  const [liked, setLiked] = useState(isInitiallyLiked);
  const [likesCount, setLikesCount] = useState(
    post?.likes?.length ?? post?.likesCount ?? 0
  );
  const [likeLoading, setLikeLoading] = useState(false);

  // Keep liked state in sync when userProfile finishes loading or post props update
  useEffect(() => {
    if (post?.liked !== undefined || post?.isLiked !== undefined) {
      setLiked(Boolean(post.liked || post.isLiked));
    } else if (Array.isArray(post?.likes) && currentUserId) {
      setLiked(checkIfLiked(post.likes, currentUserId));
    }
  }, [post?.likes, post?.liked, post?.isLiked, currentUserId]);

  // Keep likesCount in sync when post props update
  useEffect(() => {
    const count = post?.likes?.length ?? post?.likesCount ?? 0;
    setLikesCount(count);
  }, [post?.likes, post?.likesCount]);

  // ── Share State ──
  const [sharesCount, setSharesCount] = useState(
    post?.shares?.length ?? post?.sharesCount ?? 0
  );
  const [shareLoading, setShareLoading] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareCaption, setShareCaption] = useState("");

  useEffect(() => {
    const count = post?.shares?.length ?? post?.sharesCount ?? 0;
    setSharesCount(count);
  }, [post?.shares, post?.sharesCount]);

  // ── Bookmark / Save State ──
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const checkIfBookmarked = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("bookmarkedPosts") || "[]");
      return saved.some((p) => (p._id || p.id) === post._id);
    } catch (e) {
      return false;
    }
  };
  const [isBookmarked, setIsBookmarked] = useState(checkIfBookmarked);

  const handleBookmarkToggle = async () => {
    if (bookmarkLoading) return;
    setBookmarkLoading(true);

    const newBookmarkedState = !isBookmarked;
    setIsBookmarked(newBookmarkedState);

    try {
      const saved = JSON.parse(localStorage.getItem("bookmarkedPosts") || "[]");
      let updated;
      if (newBookmarkedState) {
        updated = [post, ...saved.filter((p) => (p._id || p.id) !== post._id)];
        setToastMsg({ type: "success", text: "Post saved to your bookmarks! 🔖" });
      } else {
        updated = saved.filter((p) => (p._id || p.id) !== post._id);
        setToastMsg({ type: "success", text: "Post removed from bookmarks." });
      }
      localStorage.setItem("bookmarkedPosts", JSON.stringify(updated));
      setTimeout(() => setToastMsg(null), 3000);
    } catch (e) {
      console.error(e);
    }

    try {
      await bookmarkPostApi(post._id);
    } catch (err) {
      console.log("bookmarkPostApi error", err);
    } finally {
      setBookmarkLoading(false);
    }
  };




  // ── Likes Modal State ──
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [likersList, setLikersList] = useState([]);
  const [likersLoading, setLikersLoading] = useState(false);

  // ── Menu & Edit / Delete States ──
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editBodyText, setEditBodyText] = useState(post?.body || post?.content || "");
  const [editSelectedImage, setEditSelectedImage] = useState(null); // { file, previewUrl }
  const [editLoading, setEditLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const editFileInputRef = useRef(null);

  const calculateTotalComments = () => {
    if (!comments || comments.length === 0) return post?.commentsCount || 0;
    return comments.reduce((total, commentItem) => {
      let sum = 1;
      if (typeof commentItem.repliesCount === "number") sum += commentItem.repliesCount;
      else if (Array.isArray(commentItem.replies)) sum += commentItem.replies.length;
      return total + sum;
    }, 0);
  };

  const totalInteractionCount = calculateTotalComments();
  const postBody = post?.body || post?.content;
  const authorId = post?.user?._id || post?.user?.id;
  const isMyPost = Boolean(currentUserId && authorId && String(authorId) === String(currentUserId));
  const sharedPost = post?.sharedPost || post?.originalPost || post?.post || post?.quotedPost;

  // ── Handlers ──
  const handleCommentAdded = (newCommentsList) => {
    if (onUpdate) onUpdate({ comments: newCommentsList, commentsCount: newCommentsList.length });
  };

  const handleLikeToggle = async () => {
    if (likeLoading) return;
    setLikeLoading(true);

    // Instant Optimistic Update
    const newLiked = !liked;
    const newCount = newLiked ? likesCount + 1 : Math.max(0, likesCount - 1);

    setLiked(newLiked);
    setLikesCount(newCount);

    if (onUpdate) {
      onUpdate({
        liked: newLiked,
        isLiked: newLiked,
        likesCount: newCount,
      });
    }

    try {
      const res = await togglePostLike(post._id);
      const isSuccess =
        res?.message?.toLowerCase()?.includes("success") ||
        res?.success === true ||
        Boolean(res?.data || res?.post);

      if (isSuccess) {
        const returnedLiked =
          res?.data?.liked ??
          res?.liked ??
          (res?.post?.likes && Array.isArray(res.post.likes)
            ? res.post.likes.some((l) => (l._id || l.id || l) === currentUserId)
            : newLiked);

        const serverCount =
          res?.data?.likesCount ??
          res?.likesCount ??
          (Array.isArray(res?.post?.likes) ? res.post.likes.length : undefined);

        const finalCount = typeof serverCount === "number" && serverCount > 0 ? serverCount : newCount;

        setLiked(returnedLiked);
        setLikesCount(finalCount);

        if (onUpdate) {
          onUpdate({
            liked: returnedLiked,
            isLiked: returnedLiked,
            likesCount: finalCount,
          });
        }
      } else {
        // Rollback on failure
        setLiked(!newLiked);
        setLikesCount(likesCount);
        if (onUpdate) {
          onUpdate({
            liked: !newLiked,
            isLiked: !newLiked,
            likesCount: likesCount,
          });
        }
      }
    } catch (err) {
      // Rollback on network error
      setLiked(!newLiked);
      setLikesCount(likesCount);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleOpenLikesModal = async () => {
    if (likesCount === 0) return;
    setShowLikesModal(true);
    setLikersLoading(true);
    const res = await getPostLikes(post._id, 1, 20);
    const likers = res?.data?.likes || res?.likes || res?.data || res?.users || [];
    if (Array.isArray(likers)) {
      setLikersList(likers);
    }
    setLikersLoading(false);
  };

  // ── Share Handler ──
  const openShareModal = () => {
    setShareCaption("");
    setIsShareModalOpen(true);
  };

  const handleShareSubmit = async () => {
    if (shareLoading) return;
    setShareLoading(true);

    // Optimistic update
    setSharesCount((prev) => prev + 1);

    try {
      const res = await sharePostApi(post._id, shareCaption);
      const isSuccess =
        res?.message?.toLowerCase()?.includes("success") ||
        res?.success === true ||
        Boolean(res?.data || res?.post);

      const newSharedPostObj = {
        _id: res?.data?._id || res?.data?.post?._id || res?.post?._id || `shared_${Date.now()}`,
        user: currentUser,
        body: shareCaption || "",
        createdAt: new Date().toISOString(),
        likes: [],
        likesCount: 0,
        comments: [],
        commentsCount: 0,
        sharesCount: 0,
        sharedPost: post, // Reference to original post!
      };

      // Save locally to persist shared posts
      try {
        const existingShared = JSON.parse(localStorage.getItem("mySharedPosts") || "[]");
        const updatedShared = [newSharedPostObj, ...existingShared.filter((p) => p._id !== newSharedPostObj._id)];
        localStorage.setItem("mySharedPosts", JSON.stringify(updatedShared));
      } catch (e) {
        console.error("Failed to save shared post locally", e);
      }

      if (onUpdate) {
        onUpdate({
          sharesCount: (sharesCount || 0) + 1,
          newSharedPost: newSharedPostObj,
        });
      }
      setIsShareModalOpen(false);
      setToastMsg({ type: "success", text: "Post shared to your feed! 🚀" });
      setTimeout(() => setToastMsg(null), 3000);
    } catch (err) {
      setIsShareModalOpen(false);
      setToastMsg({ type: "error", text: "Something went wrong while sharing post." });
      setTimeout(() => setToastMsg(null), 3000);
    } finally {
      setShareLoading(false);
    }
  };



  // ── Edit Post Handlers ──
  const handleEditImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      setEditSelectedImage({ file, previewUrl: evt.target.result });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleUpdatePostSubmit = async () => {
    if (editLoading) return;
    setEditLoading(true);
    setToastMsg(null);

    try {
      const res = await updatePostApi(post._id, editBodyText, editSelectedImage?.file || null);
      const isSuccess =
        res?.message?.toLowerCase()?.includes("success") ||
        res?.success === true ||
        res?.post ||
        res?.data?.post;

      if (isSuccess) {
        const updatedPostObj = res?.data?.post || res?.post || res?.data;
        const newBody = updatedPostObj?.body || editBodyText;
        const newImg = updatedPostObj?.image || (editSelectedImage ? editSelectedImage.previewUrl : post.image);

        if (onUpdate) {
          onUpdate({ body: newBody, content: newBody, image: newImg });
        }
        setIsEditModalOpen(false);
        setToastMsg({ type: "success", text: "Post updated successfully! ✨" });
        setTimeout(() => setToastMsg(null), 3000);
      } else {
        setToastMsg({ type: "error", text: res?.message || "Failed to update post." });
      }
    } catch (err) {
      setToastMsg({ type: "error", text: "Something went wrong while updating post." });
    } finally {
      setEditLoading(false);
    }
  };

  // ── Delete Post Handler ──
  const handleDeletePostSubmit = async () => {
    if (deleteLoading) return;
    setDeleteLoading(true);
    setToastMsg(null);

    try {
      const res = await deletePostApi(post._id);
      const isSuccess =
        res?.message?.toLowerCase()?.includes("success") ||
        res?.success === true;

      if (isSuccess) {
        setShowDeleteConfirm(false);
        setToastMsg({ type: "success", text: "Post deleted successfully!" });
        setTimeout(() => {
          if (onUpdate) onUpdate({ isDeleted: true });
        }, 800);
      } else {
        setToastMsg({ type: "error", text: res?.message || "Failed to delete post." });
      }
    } catch (err) {
      setToastMsg({ type: "error", text: "Something went wrong while deleting post." });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMsg && createPortal(
        <div
          className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-sm font-bold transition-all ${toastMsg.type === "success"
            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
            : "bg-red-50 text-red-800 border-red-200"
            }`}
        >
          <i
            className={`fa-solid ${toastMsg.type === "success"
              ? "fa-circle-check text-emerald-500"
              : "fa-circle-exclamation text-red-500"
              } text-lg`}
          />
          {toastMsg.text}
          <button onClick={() => setToastMsg(null)} className="ml-3 opacity-50 hover:opacity-100 cursor-pointer">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>,
        document.body
      )}

      {post && (
        <Card className="w-full bg-white dark:bg-[#0c1021] shadow-sm sm:shadow-md border-x-0 sm:border-x border-y border-gray-100 dark:border-[#161b36] rounded-none sm:rounded-[22px] overflow-hidden transition-all duration-300 hover:shadow-lg">
          {/* ── Card Header ── */}
          <CardHeader className="flex justify-between items-center p-3.5 sm:p-5 pb-2 sm:pb-3 border-b-0">
            <Link to={authorId ? `/profile/${authorId}` : "/profile"} className="flex gap-2.5 sm:gap-3.5 items-center no-underline text-inherit group min-w-0 flex-1 pr-2">
              <div className="relative cursor-pointer shrink-0">
                <UserAvatar user={post.user} size="lg" />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-[#0c1021] rounded-full" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-[15px] sm:text-[17px] font-extrabold leading-tight text-slate-900 dark:text-white group-hover:text-[#016630] dark:group-hover:text-emerald-400 transition-colors tracking-tight truncate">
                  {post.user?.name || "Anonymous"}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1 text-slate-400 text-[12px] sm:text-[13px] font-semibold flex-wrap">
                  <span className="font-bold text-slate-500 dark:text-slate-400 truncate max-w-[100px] sm:max-w-none">
                    @{post.user?.name ? post.user.name.split(" ")[0].toLowerCase() : "user"}
                  </span>
                  <span className="opacity-30">•</span>
                  <span className="shrink-0">{formatTimeAgo(post.createdAt)}</span>
                </div>
              </div>
            </Link>

            {/* Header Right Action Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Top-Right Circular Bookmark Badge Button */}
              <button
                onClick={handleBookmarkToggle}
                disabled={bookmarkLoading}
                title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 border-0 ${
                  isBookmarked
                    ? "bg-[#016630] text-white shadow-xs hover:bg-[#014d24]"
                    : "bg-green-50 dark:bg-[#052317] text-[#016630] dark:text-emerald-400 hover:bg-green-100"
                } ${bookmarkLoading ? "opacity-60 pointer-events-none" : ""}`}
              >
                {bookmarkLoading ? (
                  <i className="fa-solid fa-spinner fa-spin text-xs" />
                ) : (
                  <i className={`text-[13px] ${isBookmarked ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"}`} />
                )}
              </button>

              {/* Ellipsis Menu Button & Dropdown */}
              <div className="relative">
                <Button
                  isIconOnly
                  variant="light"
                  radius="full"
                  size="sm"
                  className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-[#141933]"
                  onClick={() => setShowMenu((prev) => !prev)}
                >
                  <i className="fa-solid fa-ellipsis text-lg sm:text-xl" />
                </Button>

                {showMenu && (
                  <div
                    className="absolute right-0 top-10 z-50 w-44 bg-white dark:bg-[#0c1021] rounded-2xl shadow-xl border border-gray-100 dark:border-[#161b36] py-1.5 animate-appearance-in"
                    onClick={() => setShowMenu(false)}
                  >
                    <button
                      onClick={handleBookmarkToggle}
                      className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#141933] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <i className={`text-blue-500 dark:text-blue-400 ${isBookmarked ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"}`} />
                      {isBookmarked ? "Unsave Post" : "Save Post"}
                    </button>
                    {isMyPost ? (
                      <>
                        <button
                          onClick={() => {
                            setEditBodyText(postBody || "");
                            setEditSelectedImage(null);
                            setIsEditModalOpen(true);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#141933] flex items-center gap-2.5 transition-colors cursor-pointer"
                        >
                          <i className="fa-regular fa-pen-to-square text-[#016630] dark:text-emerald-400" />
                          Edit Post
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5 transition-colors cursor-pointer"
                        >
                          <i className="fa-regular fa-trash-can text-red-500 dark:text-red-400" />
                          Delete Post
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(window.location.origin + `/post/${post._id}`);
                          setToastMsg({ type: "success", text: "Post link copied to clipboard!" });
                          setTimeout(() => setToastMsg(null), 3000);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#141933] flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <i className="fa-regular fa-copy text-gray-500 dark:text-gray-400" />
                        Copy Link
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          {/* ── Card Body ── */}
          <CardBody className="px-3.5 sm:px-6 py-2 overflow-visible">
            {postBody && (
              <p className="text-slate-800 dark:text-slate-200 text-[15px] sm:text-[16px] mt-1 sm:mt-2 ml-1 sm:ml-2 mb-3 sm:mb-4 font-medium leading-[1.6] whitespace-pre-wrap tracking-wide">
                {postBody}
              </p>
            )}

            {/* ── Nested Quoted Shared Post Box ── */}
            {sharedPost && (
              <div className="w-full bg-slate-50 dark:bg-[#060813] rounded-2xl border border-gray-200/80 dark:border-[#161b36] p-3 sm:p-4.5 mb-4 transition-all shadow-xs">
                {/* Quoted Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Link
                    to={sharedPost.user?._id ? `/profile/${sharedPost.user._id}` : "/profile"}
                    className="flex items-center gap-2.5 no-underline text-inherit group min-w-0 flex-1"
                  >
                    <UserAvatar user={sharedPost.user} size="md" className="shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-[14px] sm:text-[15px] text-slate-900 dark:text-white group-hover:text-[#016630] dark:group-hover:text-emerald-400 transition-colors truncate">
                        {sharedPost.user?.name || "Original Author"}
                      </span>
                      <span className="text-slate-400 text-[11px] sm:text-[12px] font-semibold truncate">
                        @{sharedPost.user?.name ? sharedPost.user.name.split(" ")[0].toLowerCase() : "user"}
                      </span>
                    </div>
                  </Link>

                  <Link
                    to={`/post/${sharedPost._id || post._id}`}
                    className="text-[#016630] dark:text-emerald-400 hover:text-[#014d24] font-extrabold text-[12px] sm:text-[13px] hover:underline flex items-center gap-1.5 no-underline transition-colors shrink-0 whitespace-nowrap bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg"
                  >
                    <span>Original Post</span> <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" />
                  </Link>
                </div>

                {/* Quoted Body Text */}
                {(sharedPost.body || sharedPost.content) && (
                  <p className="text-slate-700 dark:text-slate-200 text-[14.5px] sm:text-[15.5px] font-medium leading-relaxed mb-3 whitespace-pre-wrap px-1">
                    {sharedPost.body || sharedPost.content}
                  </p>
                )}

                {/* Quoted Image */}
                {sharedPost.image && (
                  <div
                    className="w-full rounded-xl sm:rounded-2xl overflow-hidden border border-gray-100 dark:border-[#161b36] shadow-sm bg-gray-100 dark:bg-slate-900 cursor-pointer"
                    onClick={() => setIsImageModalOpen(true)}
                  >
                    <img
                      src={sharedPost.image}
                      alt="Original post media"
                      className="w-full h-auto max-h-[550px] object-cover hover:scale-[1.01] transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Standard image if not a shared post */}
            {!sharedPost && post.image && (
              <div
                className="w-full rounded-[20px] overflow-hidden mb-5 border border-gray-50 shadow-sm flex bg-gray-100 cursor-pointer"
                onClick={() => setIsImageModalOpen(true)}
              >
                <img
                  src={post.image}
                  alt="Post media"
                  className="w-full h-auto max-h-[600px] object-cover hover:scale-[1.01] transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            )}


            {!isSingleView && (
              <div className="flex justify-end mb-2">
                <Link
                  to={`/post/${post._id}`}
                  className="text-[#016630] text-[14px] font-extrabold hover:underline flex items-center gap-1.5 no-underline opacity-80 hover:opacity-100"
                >
                  View details <i className="fa-solid fa-arrow-right-long text-[12px]" />
                </Link>
              </div>
            )}

            <Divider className="my-2 bg-gray-50 dark:bg-[#161b36]" />

            {/* ── Stats Row ── */}
            <div className="flex justify-between items-center px-1 text-gray-400 text-[13px] sm:text-[14px] font-bold py-2">
              <div className="flex items-center gap-3 sm:gap-5">
                {/* Likes count — clickable to open who liked modal */}
                <button
                  onClick={handleOpenLikesModal}
                  className={`flex items-center gap-2 cursor-pointer group transition-all ${likesCount === 0 ? "pointer-events-none" : ""}`}
                >
                  <div className={`p-2 rounded-full transition-all duration-300 ${liked ? "bg-blue-100 dark:bg-blue-950/60" : "bg-blue-50 dark:bg-blue-950/30 group-hover:bg-blue-100"}`}>
                    <i className={`fa-solid fa-thumbs-up text-[13px] sm:text-[15px] ${liked ? "text-blue-600 dark:text-blue-400" : "text-blue-500"}`} />
                  </div>
                  <span className={`font-bold text-[13px] sm:text-[15px] transition-colors ${liked ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400 group-hover:text-blue-600"}`}>
                    {likesCount}
                  </span>
                </button>

                <div className="flex items-center gap-2 cursor-pointer group">
                  <div className="bg-purple-50 dark:bg-purple-950/30 group-hover:bg-purple-100 p-2 rounded-full transition-all duration-300">
                    <i className="fa-solid fa-share-nodes text-purple-500 text-[13px] sm:text-[15px]" />
                  </div>
                  <span className="group-hover:text-purple-600 transition-colors font-bold text-slate-500 dark:text-slate-400 text-[13px] sm:text-[15px]">{sharesCount}</span>
                </div>
              </div>

              {!isSingleView ? (
                <Link to={`/post/${post._id}`} className="cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 transition-colors font-extrabold text-[12px] sm:text-[13px] uppercase tracking-wider text-slate-400 no-underline">
                  {totalInteractionCount} comments
                </Link>
              ) : (
                <div className="font-extrabold text-[12px] sm:text-[13px] uppercase tracking-wider text-slate-400">
                  {totalInteractionCount} comments
                </div>
              )}
            </div>

            <Divider className="my-2 bg-gray-50 dark:bg-[#161b36]" />

            {/* ── Action Buttons ── */}
            <div className="flex justify-between items-center py-1 gap-1 sm:gap-2">
              {/* Like Button */}
              <button
                onClick={handleLikeToggle}
                disabled={likeLoading}
                className={`flex flex-1 items-center justify-center gap-1.5 sm:gap-2.5 font-bold text-[13px] sm:text-[15px] py-2.5 sm:py-3.5 rounded-xl cursor-pointer transition-all active:scale-95 select-none
                  ${liked
                    ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100"
                    : "text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                  } ${likeLoading ? "opacity-60 pointer-events-none" : ""}`}
              >
                {likeLoading ? (
                  <i className="fa-solid fa-spinner fa-spin text-base sm:text-xl" />
                ) : (
                  <i className={`text-base sm:text-xl ${liked ? "fa-solid fa-thumbs-up" : "fa-regular fa-thumbs-up"}`} />
                )}
                <span>{liked ? "Liked" : "Like"}</span>
              </button>

              {/* Comment Button */}
              <button
                onClick={() => setShowCommentInput(!showCommentInput)}
                className={`flex flex-1 items-center justify-center gap-1.5 sm:gap-2.5 font-bold text-[13px] sm:text-[15px] py-2.5 sm:py-3.5 rounded-xl cursor-pointer transition-all active:scale-95 select-none
                  ${showCommentInput
                    ? "text-[#016630] dark:text-emerald-400 bg-green-50 dark:bg-green-950/40 hover:bg-green-100"
                    : "text-slate-500 dark:text-slate-300 hover:text-[#016630] dark:hover:text-emerald-400 hover:bg-green-50 dark:hover:bg-green-950/30"
                  }`}
              >
                <i className={`text-base sm:text-xl ${showCommentInput ? "fa-solid fa-comment" : "fa-regular fa-comment"}`} />
                <span>Comment</span>
              </button>

              {/* Share Button */}
              <button
                onClick={openShareModal}
                disabled={shareLoading}
                className={`flex flex-1 items-center justify-center gap-1.5 sm:gap-2.5 font-bold text-slate-500 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 text-[13px] sm:text-[15px] py-2.5 sm:py-3.5 rounded-xl cursor-pointer transition-all active:scale-95 select-none ${shareLoading ? "opacity-60 pointer-events-none" : ""}`}
              >
                {shareLoading ? (
                  <i className="fa-solid fa-spinner fa-spin text-base sm:text-xl text-purple-600" />
                ) : (
                  <i className="fa-regular fa-share-from-square text-base sm:text-xl" />
                )}
                <span>Share</span>
              </button>
            </div>


            {showCommentInput && (
              <CommentInput
                currentUser={currentUser}
                setComments={setComments}
                postId={post._id}
                onCommentAdded={handleCommentAdded}
              />
            )}
            {showCommentInput && (
              <CommentList
                comments={comments}
                postId={post._id}
                onCommentsRefresh={setComments}
              />
            )}
          </CardBody>

          {/* ── Top Comment Preview ── */}
          {!isSingleView && post.topComment && (
            <CardFooter className="flex flex-col p-5 pt-0 bg-transparent">
              <Divider className="w-full mt-2 mb-5 bg-gray-50" />
              <div className="flex gap-3.5 mb-4 w-full">
                <Link to={post.topComment.commentCreator?._id ? `/profile/${post.topComment.commentCreator._id}` : "/profile"}>
                  <UserAvatar user={post.topComment.commentCreator} size="sm" className="mt-0.5" />
                </Link>
                <div className="bg-[#f0f2f5] px-4.5 py-3 rounded-[18px] w-fit max-w-[88%] shadow-sm">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      to={post.topComment.commentCreator?._id ? `/profile/${post.topComment.commentCreator._id}` : "/profile"}
                      className="font-bold text-[15px] text-gray-900 hover:underline tracking-tight no-underline"
                    >
                      {post.topComment.commentCreator?.name || "Anonymous"}
                    </Link>
                    <span className="text-gray-400 text-[12px] font-normal ml-1">
                      {formatTimeAgo(post.topComment.createdAt)}
                    </span>
                  </div>
                  <p className="text-[14.5px] text-gray-800 font-medium leading-[1.5] whitespace-pre-wrap">
                    {post.topComment.content}
                  </p>
                </div>
              </div>
              <Link
                to={`/post/${post._id}`}
                className="text-[#016630] text-[14px] font-extrabold hover:underline self-start ml-[54px] no-underline tracking-wide opacity-80"
              >
                View all comments →
              </Link>
            </CardFooter>
          )}
        </Card>
      )}

      {/* ── Image Full-Screen Modal ── */}
      {isImageModalOpen && post?.image && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setIsImageModalOpen(false)}
        >
          <button
            className="absolute top-6 right-6 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-50 shadow-lg backdrop-blur-md"
            onClick={(e) => { e.stopPropagation(); setIsImageModalOpen(false); }}
          >
            <i className="fa-solid fa-xmark text-xl" />
          </button>
          <img
            src={post.image}
            alt="Fullscreen media"
            className="max-w-[95vw] max-h-[95vh] object-contain rounded-[20px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>,
        document.body
      )}

      {/* ── Who Liked Modal ── */}
      {showLikesModal && createPortal(
        <div
          className="fixed inset-0 z-[99998] flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setShowLikesModal(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="bg-blue-50 p-2 rounded-full">
                  <i className="fa-solid fa-thumbs-up text-blue-500 text-sm" />
                </div>
                <span className="font-extrabold text-gray-800 text-[17px]">
                  {likesCount} {likesCount === 1 ? "Like" : "Likes"}
                </span>
              </div>
              <button
                onClick={() => setShowLikesModal(false)}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-gray-600" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="max-h-72 overflow-y-auto py-3 px-4">
              {likersLoading ? (
                <div className="flex items-center justify-center py-10">
                  <i className="fa-solid fa-spinner fa-spin text-[#016630] text-2xl" />
                </div>
              ) : likersList.length === 0 ? (
                <p className="text-center text-gray-400 font-medium py-8">No likes yet</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {likersList.map((liker) => {
                    const likerId = liker._id || liker.id;
                    return (
                      <li key={likerId}>
                        <Link
                          to={likerId ? `/profile/${likerId}` : "/profile"}
                          onClick={() => setShowLikesModal(false)}
                          className="flex items-center gap-3.5 hover:bg-gray-50 px-3 py-2.5 rounded-2xl transition-colors no-underline group"
                        >
                          <UserAvatar user={liker} size="md" />
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-900 text-[15px] group-hover:text-[#016630] transition-colors">
                              {liker.name || "Unknown"}
                            </span>
                            {liker.username && (
                              <span className="text-gray-400 text-[12px] font-medium">
                                @{liker.username}
                              </span>
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Edit Post Modal ── */}
      {isEditModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-appearance-in"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                <i className="fa-regular fa-pen-to-square text-[#016630]" /> Edit Post
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-gray-600" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <UserAvatar user={post.user} size="lg" />
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">{post.user?.name}</span>
                  <span className="text-xs text-gray-400 font-semibold">Editing post</span>
                </div>
              </div>

              <textarea
                value={editBodyText}
                onChange={(e) => setEditBodyText(e.target.value)}
                placeholder="What's on your mind?"
                rows={4}
                className="w-full bg-gray-50/80 rounded-[16px] p-4 text-gray-800 font-medium text-[15px] focus:outline-none focus:bg-gray-100 transition-colors resize-none border border-gray-100"
              />

              {/* Image Section */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Post Image</label>
                {(editSelectedImage || post.image) ? (
                  <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center max-h-56">
                    <img
                      src={editSelectedImage ? editSelectedImage.previewUrl : post.image}
                      alt="Post attachment"
                      className="max-h-56 object-contain"
                    />
                    <button
                      onClick={() => setEditSelectedImage(null)}
                      className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer"
                      title="Change image"
                    >
                      <i className="fa-solid fa-xmark text-xs" />
                    </button>
                  </div>
                ) : null}

                <input
                  type="file"
                  ref={editFileInputRef}
                  hidden
                  accept="image/*"
                  onChange={handleEditImageSelect}
                />

                <Button
                  variant="flat"
                  size="sm"
                  onClick={() => editFileInputRef.current?.click()}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold self-start rounded-xl"
                >
                  <i className="fa-regular fa-image text-green-600" />
                  {editSelectedImage || post.image ? "Change Photo" : "Upload Photo"}
                </Button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end items-center gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <Button
                variant="light"
                onClick={() => setIsEditModalOpen(false)}
                className="font-bold text-gray-500 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdatePostSubmit}
                isLoading={editLoading}
                className="bg-[#016630] hover:bg-[#014d24] text-white font-extrabold px-6 rounded-xl shadow-sm"
              >
                {editLoading ? "Updating..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Delete Confirm Modal ── */}
      {showDeleteConfirm && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-appearance-in"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 mx-auto flex items-center justify-center mb-4 text-2xl">
              <i className="fa-regular fa-trash-can" />
            </div>
            <h3 className="text-lg font-extrabold text-gray-900 mb-2">Delete Post?</h3>
            <p className="text-gray-500 text-sm font-medium mb-6 leading-relaxed">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="flat"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeletePostSubmit}
                isLoading={deleteLoading}
                className="flex-1 font-extrabold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Share Post Modal ── */}
      {isShareModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-appearance-in"
          onClick={() => setIsShareModalOpen(false)}
        >
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                <i className="fa-solid fa-share-nodes text-purple-600" /> Share Post
              </h3>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-gray-600" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-4">
              {/* User Info */}
              <div className="flex items-center gap-3">
                <UserAvatar user={currentUser} size="lg" />
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">{currentUser?.name}</span>
                  <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                    <i className="fa-solid fa-earth-americas text-[10px]" /> Public
                  </span>
                </div>
              </div>

              {/* Caption Textarea */}
              <textarea
                value={shareCaption}
                onChange={(e) => setShareCaption(e.target.value)}
                placeholder="Say something about this post..."
                rows={3}
                className="w-full bg-gray-50/80 rounded-[16px] p-4 text-gray-800 font-medium text-[15px] focus:outline-none focus:bg-gray-100 transition-colors resize-none border border-gray-100 placeholder:text-gray-400"
                autoFocus
              />

              {/* Original Post Preview Box */}
              <div className="rounded-[18px] border border-gray-200 bg-gray-50/60 p-4 flex flex-col gap-2.5 shadow-inner">
                <div className="flex items-center gap-2.5">
                  <UserAvatar user={post.user} size="sm" />
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-800 text-sm">{post.user?.name || "User"}</span>
                    <span className="text-[11px] text-gray-400">{formatTimeAgo(post.createdAt)}</span>
                  </div>
                </div>
                {postBody && (
                  <p className="text-gray-700 text-xs font-medium line-clamp-3 leading-relaxed whitespace-pre-wrap">
                    {postBody}
                  </p>
                )}
                {post.image && (
                  <div className="rounded-xl overflow-hidden max-h-40 border border-gray-100 bg-gray-100 mt-1">
                    <img src={post.image} alt="Original media" className="w-full h-full object-cover max-h-40" />
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end items-center gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <Button
                variant="light"
                onClick={() => setIsShareModalOpen(false)}
                className="font-bold text-gray-500 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleShareSubmit}
                isLoading={shareLoading}
                className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold px-6 rounded-xl shadow-sm"
              >
                {shareLoading ? "Sharing..." : "Share Now"}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}




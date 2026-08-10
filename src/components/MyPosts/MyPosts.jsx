import React, { useState, useEffect, useContext, useRef } from "react";
import { Link } from "react-router-dom";
import PostCard from "../PostCard/PostCard";
import UserAvatar from "../UserAvatar/UserAvatar";
import { getUserPostsApi, getMyProfileApi } from "../Profile/ProfileApi";
import { getPosts, getUserPosts, createPostApi } from "../AllPosts/AllPosts";
import { AuthContext } from "../../Context/AuthContext";

export default function MyPosts() {
  const { userProfile } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [postBody, setPostBody] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchMyPosts = async () => {
    setIsLoading(true);
    try {
      let myId = userProfile?._id || userProfile?.id;
      let myName = userProfile?.name;

      // 1. If myId is missing, fetch profile data
      if (!myId) {
        try {
          const profileRes = await getMyProfileApi();
          const userObj = profileRes?.data?.user || profileRes?.user || profileRes?.data || profileRes;
          if (userObj) {
            myId = userObj._id || userObj.id;
            myName = userObj.name;
          }
        } catch (e) {}
      }

      let apiPostsList = [];

      // 2. Fetch user posts by ID from API
      if (myId) {
        try {
          const res = await getUserPostsApi(myId);
          apiPostsList = res?.posts || res?.data?.posts || res?.data || [];
        } catch (e) {}
      }

      // 3. Fetch all posts feed and filter by user ID / name as backup
      let feedFiltered = [];
      try {
        const allRes = await getPosts(60, 1);
        const allList = allRes?.posts || allRes?.data || [];
        if (Array.isArray(allList)) {
          feedFiltered = allList.filter((p) => {
            const pUserId = p.user?._id || p.user?.id || p.user;
            const pUserName = p.user?.name;
            const matchesId = myId && String(pUserId) === String(myId);
            const matchesName = myName && pUserName && String(pUserName).toLowerCase() === String(myName).toLowerCase();
            return matchesId || matchesName;
          });
        }
      } catch (e) {}

      // 4. Local storage shared / created posts
      let localShared = [];
      let localCreated = [];
      try {
        localShared = JSON.parse(localStorage.getItem("mySharedPosts") || "[]");
        localCreated = JSON.parse(localStorage.getItem("myCreatedPosts") || "[]");
      } catch (e) {}

      // 5. Combine and deduplicate all sources
      const combined = [
        ...(Array.isArray(localShared) ? localShared : []),
        ...(Array.isArray(localCreated) ? localCreated : []),
        ...(Array.isArray(apiPostsList) ? apiPostsList : []),
        ...(Array.isArray(feedFiltered) ? feedFiltered : []),
      ];

      const uniqueMap = new Map();
      combined.forEach((p) => {
        if (p && (p._id || p.id)) {
          uniqueMap.set(p._id || p.id, p);
        }
      });

      const finalPosts = Array.from(uniqueMap.values());
      // Sort newest first
      finalPosts.sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()));

      setPosts(finalPosts);
    } catch (err) {
      console.error("fetchMyPosts error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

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
      const formData = new FormData();
      formData.append("body", postBody.trim());
      if (selectedImage?.file) {
        formData.append("image", selectedImage.file);
      }

      const res = await createPostApi(formData);
      if (res && (res.message === "success" || res.post || res.data)) {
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
      {/* ── My Posts Header Banner ── */}
      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 text-[#016630] flex items-center justify-center text-xl shadow-2xs">
            <i className="fa-regular fa-image" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Posts</h1>
            <p className="text-gray-500 text-sm font-medium">Manage and view all your published posts</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-green-50 text-[#016630] px-3.5 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 border border-green-100">
            <span>{posts.length}</span>
            <span>{posts.length === 1 ? "Post" : "Posts"}</span>
          </div>
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="px-4 py-2 rounded-xl bg-[#016630] text-white font-bold text-xs hover:bg-[#014d24] transition-all shadow-xs flex items-center gap-2 cursor-pointer border-0"
          >
            <i className={`fa-solid ${isCreating ? "fa-xmark" : "fa-plus"} text-xs`} />
            {isCreating ? "Cancel" : "New Post"}
          </button>
        </div>
      </div>

      {/* ── Post Creation Card ── */}
      {isCreating && (
        <div className="bg-white rounded-[24px] shadow-md border border-green-100 p-6 flex flex-col gap-4 animate-appearance-in">
          <div className="flex items-center gap-3">
            <UserAvatar user={userProfile} size="md" />
            <div>
              <h4 className="font-bold text-gray-900 text-sm">{userProfile?.name || "User"}</h4>
              <p className="text-xs text-gray-400 font-medium">Create a new post</p>
            </div>
          </div>

          <textarea
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full min-h-[100px] bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-[#016630]/30 transition-all resize-none"
          />

          {selectedImage && (
            <div className="relative w-full max-h-48 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
              <img src={selectedImage.previewUrl} alt="Preview" className="w-full h-48 object-cover" />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-black transition-all border-0 cursor-pointer"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-gray-50">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#016630] bg-gray-50 hover:bg-green-50 px-3.5 py-2 rounded-xl transition-all cursor-pointer border-0"
            >
              <i className="fa-regular fa-image text-base text-[#016630]" />
              Add Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />

            <button
              onClick={handleCreatePostSubmit}
              disabled={createLoading || (!postBody.trim() && !selectedImage)}
              className="px-6 py-2.5 rounded-xl bg-[#016630] text-white font-bold text-xs hover:bg-[#014d24] transition-all shadow-xs disabled:opacity-50 cursor-pointer border-0 flex items-center gap-2"
            >
              {createLoading && <i className="fa-solid fa-spinner fa-spin text-xs" />}
              Publish Post
            </button>
          </div>
        </div>
      )}

      {/* ── Posts Feed or Empty State ── */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="w-full h-64 bg-white rounded-[20px] shadow-sm border border-gray-100 animate-pulse p-6">
              <div className="flex gap-3 items-center mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex flex-col gap-2">
                  <div className="w-32 h-3 bg-gray-200 rounded" />
                  <div className="w-20 h-2 bg-gray-200 rounded" />
                </div>
              </div>
              <div className="w-full h-32 bg-gray-100 rounded-xl" />
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <PostCard key={post._id || post.id} post={post} onUpdate={fetchMyPosts} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-green-50 text-[#016630] flex items-center justify-center text-3xl mb-4 border border-green-100">
            <i className="fa-regular fa-image" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Posts Created Yet</h3>
          <p className="text-gray-500 text-sm max-w-md mb-6 leading-relaxed">
            You haven't published any posts yet. Share your thoughts, photos, and ideas with the community!
          </p>
          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 rounded-xl bg-[#016630] text-white font-bold text-sm hover:bg-[#014d24] transition-all shadow-sm cursor-pointer border-0"
          >
            Create Your First Post
          </button>
        </div>
      )}
    </div>
  );
}

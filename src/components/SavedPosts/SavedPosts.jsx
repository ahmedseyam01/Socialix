import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PostCard from "../PostCard/PostCard";
import { getBookmarksApi } from "../AllPosts/AllPosts";

export default function SavedPosts() {
  const [savedPosts, setSavedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSavedPosts = async () => {
    setIsLoading(true);
    let localPosts = [];
    try {
      localPosts = JSON.parse(localStorage.getItem("bookmarkedPosts") || "[]");
    } catch (e) {
      console.error(e);
    }

    try {
      const apiRes = await getBookmarksApi();
      if (apiRes && Array.isArray(apiRes.posts)) {
        // Merge API posts and local storage posts without duplicates
        const combined = [...apiRes.posts, ...localPosts];
        const uniqueMap = new Map();
        combined.forEach((p) => {
          if (p && (p._id || p.id)) {
            uniqueMap.set(p._id || p.id, p);
          }
        });
        setSavedPosts(Array.from(uniqueMap.values()));
      } else {
        setSavedPosts(localPosts);
      }
    } catch (err) {
      setSavedPosts(localPosts);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSavedPosts();
  }, []);

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      {/* ── Saved Posts Header Banner ── */}
      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 text-[#016630] flex items-center justify-center text-xl shadow-2xs">
            <i className="fa-solid fa-bookmark" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Saved Posts</h1>
            <p className="text-gray-500 text-sm font-medium">Your bookmarked posts saved for later</p>
          </div>
        </div>
        <div className="bg-green-50 text-[#016630] px-3.5 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 border border-green-100">
          <span>{savedPosts.length}</span>
          <span>{savedPosts.length === 1 ? "Post" : "Posts"}</span>
        </div>
      </div>

      {/* ── Posts Feed or Empty State ── */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="w-full h-64 bg-white dark:bg-[#0c1021] rounded-[20px] shadow-sm border border-gray-100 dark:border-[#161b36] animate-pulse p-6">
              <div className="flex gap-3 items-center mb-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-[#141933] rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="w-32 h-4 bg-gray-200 dark:bg-[#141933] rounded-md" />
                  <div className="w-20 h-3 bg-gray-200 dark:bg-[#141933] rounded-md" />
                </div>
              </div>
              <div className="w-full h-32 bg-gray-100 dark:bg-[#060813] rounded-xl" />
            </div>
          ))}
        </div>
      ) : savedPosts.length > 0 ? (
        <div className="flex flex-col gap-6">
          {savedPosts.map((post) => (
            <PostCard key={post._id || post.id} post={post} onUpdate={loadSavedPosts} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-green-50 text-[#016630] flex items-center justify-center text-3xl mb-4 border border-green-100">
            <i className="fa-regular fa-bookmark" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Saved Posts Yet</h3>
          <p className="text-gray-500 text-sm max-w-md mb-6 leading-relaxed">
            When you click the bookmark icon on any post, it will be saved here so you can easily find and view it anytime.
          </p>
          <Link
            to="/"
            className="px-6 py-3 rounded-xl bg-[#016630] text-white font-bold text-sm hover:bg-[#014d24] transition-all shadow-sm no-underline"
          >
            Explore Feed
          </Link>
        </div>
      )}
    </div>
  );
}

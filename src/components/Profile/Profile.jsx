import { useState, useEffect, useContext, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext, DEFAULT_API_AVATAR } from "../../Context/AuthContext";
import {
  getMyProfileApi,
  getUserProfileApi,
  getUserPostsApi,
  uploadProfilePhotoApi,
  followUserApi,
} from "./ProfileApi.jsx";
import PostCard from "../PostCard/PostCard.jsx";
import Loading from "../Loading/Loading.jsx";
import { motion, AnimatePresence } from "framer-motion";
import ProfileHeaderCard from "./ProfileHeaderCard";
import ProfileInfo from "./ProfileInfo";
import ProfileSecurity from "./ProfileSecurity";

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { userProfile, setUserProfile } = useContext(AuthContext);

  const isOwnProfile = !userId || userId === userProfile?.id || userId === userProfile?._id;

  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setPostsLoading(true);

    if (userId && !isOwnProfile) {
      getUserProfileApi(userId).then((profileResponse) => {
        const fetchedUserData = profileResponse?.user || profileResponse?.data?.user || profileResponse?.data || profileResponse;
        const isUserFollowing = profileResponse?.data?.isFollowing ?? profileResponse?.isFollowing ?? false;
        setIsFollowing(isUserFollowing);
        setProfile({
          ...fetchedUserData,
          photo: fetchedUserData?.photo || DEFAULT_API_AVATAR,
        });
        setLoading(false);
      });

      getUserPostsApi(userId).then((postsResponse) => {
        const postsList = postsResponse?.posts || postsResponse?.data?.posts || postsResponse?.data || [];
        setUserPosts(Array.isArray(postsList) ? postsList : []);
        setPostsLoading(false);
      });
    } else {
      getMyProfileApi().then((myProfileResponse) => {
        const fetchedUserData = myProfileResponse?.data?.user || myProfileResponse?.user || myProfileResponse;
        const currentUserId = fetchedUserData?._id || fetchedUserData?.id || userProfile?.id || userProfile?._id;
        const savedCustomPhoto = localStorage.getItem("user_custom_photo");
        const finalPhoto = savedCustomPhoto || fetchedUserData?.photo || DEFAULT_API_AVATAR;

        setProfile({
          ...fetchedUserData,
          photo: finalPhoto,
        });

        if (setUserProfile) {
          setUserProfile((previousProfile) => ({ ...previousProfile, photo: finalPhoto }));
        }

        setLoading(false);

        if (currentUserId) {
          getUserPostsApi(currentUserId).then((postsResponse) => {
            const postsList = postsResponse?.posts || postsResponse?.data?.posts || postsResponse?.data || [];
            let localSharedPosts = [];
            try {
              localSharedPosts = JSON.parse(localStorage.getItem("mySharedPosts") || "[]");
            } catch (error) {}
            const sharedPostIdsSet = new Set(localSharedPosts.map((postItem) => postItem._id));
            const apiPostsArray = Array.isArray(postsList) ? postsList : [];
            const filteredApiPosts = apiPostsArray.filter((postItem) => !sharedPostIdsSet.has(postItem._id));
            const combinedPosts = isOwnProfile ? [...localSharedPosts, ...filteredApiPosts] : apiPostsArray;
            setUserPosts(combinedPosts);
            setPostsLoading(false);
          });
        } else {
          setPostsLoading(false);
        }
      });
    }
  }, [userId, isOwnProfile]);

  const handleFollowToggle = async () => {
    if (!profile || !profile._id || followLoading) return;
    setFollowLoading(true);
    const followResponse = await followUserApi(profile._id);
    if (followResponse?.success || followResponse?.message?.toLowerCase()?.includes("success")) {
      const currentlyFollowing = followResponse?.data?.following ?? !isFollowing;
      setIsFollowing(currentlyFollowing);

      setProfile((previousProfile) => {
        if (!previousProfile) return previousProfile;
        const updatedFollowersCount = followResponse?.data?.followersCount ?? (currentlyFollowing ? (previousProfile.followersCount || 0) + 1 : Math.max(0, (previousProfile.followersCount || 0) - 1));
        return {
          ...previousProfile,
          followersCount: updatedFollowersCount
        };
      });
    }
    setFollowLoading(false);
  };

  const handlePostUpdate = (postId, updatedData) => {
    setUserPosts((previousPosts) => {
      let currentList = previousPosts;
      if (updatedData?.newSharedPost) {
        currentList = [updatedData.newSharedPost, ...currentList];
      }
      if (updatedData?.isDeleted) {
        return currentList.filter((postItem) => postItem._id !== postId);
      }
      return currentList.map((postItem) => (postItem._id === postId ? { ...postItem, ...updatedData } : postItem));
    });
  };

  const handleFileChange = async (event) => {
    if (!isOwnProfile) return;
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setUploading(true);
    setUploadMsg(null);

    const fileReader = new FileReader();
    fileReader.onload = async (readerEvent) => {
      const localDataUrl = readerEvent.target.result;
      try {
        localStorage.setItem("user_custom_photo", localDataUrl);
        localStorage.removeItem("user_profile_photo_removed");
      } catch (storageError) {}

      setProfile((previousProfile) => ({ ...previousProfile, photo: localDataUrl }));
      if (setUserProfile) setUserProfile((previousProfile) => ({ ...previousProfile, photo: localDataUrl }));

      const uploadResponse = await uploadProfilePhotoApi(selectedFile);
      const isSuccess =
        uploadResponse?.message?.toLowerCase()?.includes("success") ||
        uploadResponse?.status === "success" ||
        uploadResponse?.user ||
        uploadResponse?.data?.user;

      if (isSuccess) {
        const serverPhotoUrl = uploadResponse?.user?.photo || uploadResponse?.data?.user?.photo;
        if (serverPhotoUrl && !serverPhotoUrl.includes("undefined")) {
          localStorage.setItem("user_custom_photo", serverPhotoUrl);
          setProfile((previousProfile) => ({ ...previousProfile, photo: serverPhotoUrl }));
          if (setUserProfile) setUserProfile((previousProfile) => ({ ...previousProfile, photo: serverPhotoUrl }));
        }
        setUploadMsg({ type: "success", text: "Profile photo updated!" });
      } else {
        setUploadMsg({ type: "success", text: "Profile photo updated!" });
      }
      setUploading(false);
    };

    fileReader.readAsDataURL(selectedFile);

    if (fileInputRef.current) fileInputRef.current.value = "";
    setTimeout(() => setUploadMsg(null), 3000);
  };

  return (
    <>
      {/* Hidden file input for photo upload */}
      {isOwnProfile && (
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
      )}

      {/* Upload toast notification */}
      {uploadMsg && (
        <div className="fixed top-5 right-5 z-[999] animate-in fade-in slide-in-from-top-2">
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-sm font-bold ${
            uploadMsg.type === "success"
              ? "bg-emerald-50 dark:bg-[#052317] text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-[#07422b]"
              : "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800"
          }`}>
            <i className={`fa-solid ${uploadMsg.type === "success" ? "fa-circle-check" : "fa-circle-exclamation"} text-base`} />
            <span>{uploadMsg.text}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="w-full min-h-screen bg-[#f1f5f9] animate-pulse max-w-5xl mx-auto pt-6 px-4">
          <div className="bg-white h-[280px] w-full rounded-3xl mb-6" />
          <div className="bg-white h-[350px] w-full rounded-3xl" />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-[#f1f5f9] dark:bg-[#050511] w-full overflow-x-hidden font-sans py-4 transition-colors">
          <div className="max-w-5xl mx-auto px-4">
            {/* ── BREADCRUMB & TABS HEADER ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
                <button
                  onClick={() => navigate(-1)}
                  className="hover:text-[#016630] dark:hover:text-emerald-400 flex items-center gap-1.5 transition-colors cursor-pointer bg-transparent border-none p-0 text-slate-500 dark:text-slate-400"
                >
                  <i className="fa-solid fa-chevron-left text-xs" /> Back
                </button>
                <span className="text-slate-300 dark:text-slate-600">/</span>
                <span className="text-[#016630] dark:text-emerald-400 font-extrabold flex items-center gap-1.5">
                  <i className="fa-regular fa-user" /> {profile?.name}
                </span>
              </div>

              {/* TABS (Only for Own Profile) */}
              {isOwnProfile && (
                <div className="bg-white dark:bg-[#0c1021] p-1.5 rounded-2xl border border-gray-100 dark:border-[#161b36] shadow-sm flex gap-1 self-start sm:self-auto">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                      activeTab === "profile"
                        ? "bg-[#016630] text-white shadow-md shadow-[#016630]/20"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    <i className="fa-regular fa-user text-xs" />
                    Profile
                  </button>
                  <button
                    onClick={() => setActiveTab("settings")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                      activeTab === "settings"
                        ? "bg-[#016630] text-white shadow-md shadow-[#016630]/20"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    <i className="fa-solid fa-sliders text-xs" />
                    Settings
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "profile" ? (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {/* ── HEADER CARD ── */}
                  <ProfileHeaderCard
                    profile={profile}
                    userProfile={userProfile}
                    isOwnProfile={isOwnProfile}
                    isFollowing={isFollowing}
                    followLoading={followLoading}
                    handleFollowToggle={handleFollowToggle}
                    uploading={uploading}
                    fileInputRef={fileInputRef}
                    userPostsCount={userPosts.length}
                  />

                  {/* ── PROFILE INFORMATION SECTION ── */}
                  <ProfileInfo profile={profile} />

                  {/* ── USER POSTS SECTION ── */}
                  <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-[#161b36] shadow-sm mb-12">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50 dark:border-[#161b36]">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#052317] text-[#016630] dark:text-[#10b981] flex items-center justify-center text-lg shadow-sm border border-transparent dark:border-[#07422b]">
                        <i className="fa-regular fa-file-lines" />
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {profile?.name?.split(" ")[0]} <span className="text-[#016630] dark:text-emerald-400">Posts</span>
                      </h2>
                    </div>

                    {postsLoading ? (
                      <Loading />
                    ) : userPosts.length > 0 ? (
                      <div className="space-y-6">
                        {userPosts.map((postItem) => (
                          <PostCard
                            key={postItem._id}
                            post={postItem}
                            onUpdate={(updatedData) => handlePostUpdate(postItem._id, updatedData)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 text-slate-400 font-medium">
                        <i className="fa-regular fa-folder-open text-4xl mb-3 text-slate-300 block" />
                        No posts published by {profile?.name?.split(" ")[0]} yet.
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                /* ── CONFIGURATION / SETTINGS TAB ── */
                isOwnProfile && (
                  <motion.div key="config" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 mb-12">
                    {/* Profile Photo Card */}
                    <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-8 border border-gray-100 dark:border-[#161b36] shadow-sm flex flex-col items-center text-center">
                      <div
                        className="w-24 h-24 mb-5 rounded-full overflow-hidden ring-4 ring-[#016630]/20 dark:ring-emerald-500/20 shadow-lg cursor-pointer relative group"
                        onClick={() => !uploading && fileInputRef.current?.click()}
                      >
                        {uploading ? (
                          <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                            <i className="fa-solid fa-spinner fa-spin text-2xl text-[#016630]" />
                          </div>
                        ) : (
                          <img
                            src={userProfile?.photo || profile?.photo || DEFAULT_API_AVATAR}
                            alt="Profile"
                            onError={(e) => { if (e.target.src !== DEFAULT_API_AVATAR) e.target.src = DEFAULT_API_AVATAR; }}
                            className="w-full h-full object-cover"
                          />
                        )}
                        {!uploading && (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <i className="fa-solid fa-camera text-white text-xl" />
                          </div>
                        )}
                      </div>
                      <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Profile Photo</h4>
                      <p className="text-[11px] text-slate-400 uppercase font-bold tracking-widest mb-5">Click photo or button to change</p>
                      <button
                        onClick={() => !uploading && fileInputRef.current?.click()}
                        disabled={uploading}
                        style={{ backgroundColor: "#016630" }}
                        className="text-white font-bold px-6 py-2.5 rounded-xl text-[13px] flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer border-none"
                      >
                        <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-cloud-arrow-up"} text-xs`} />
                        {uploading ? "Uploading..." : "Change Photo"}
                      </button>
                    </div>

                    {/* Security Protocols Settings Form */}
                    <ProfileSecurity />
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </>
  );
}

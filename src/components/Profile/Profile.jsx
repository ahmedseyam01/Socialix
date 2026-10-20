import { useState, useEffect, useContext, useRef } from "react";
import Button from "../ui/Button";
import { asButton } from "../../utils/a11y";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { hasCustomPhoto, getDefaultAvatarFile } from "../../utils/avatar";
import { applyPostUpdate } from "../../utils/postList";
import { useToast } from "../ui/toastContext";
import { AuthContext, DEFAULT_API_AVATAR } from "../../Context/contexts";
import {
  getMyProfileApi,
  getUserProfileApi,
  getUserPostsApi,
  uploadProfilePhotoApi,
  followUserApi,
} from "../../api/users";
import PostCard from "../PostCard/PostCard.jsx";
import Loading from "../Loading/Loading.jsx";
import { motion, AnimatePresence } from "framer-motion";
import ProfileHeaderCard from "./ProfileHeaderCard";
import ProfileInfo from "./ProfileInfo";
import ProfileSecurity from "./ProfileSecurity";

// Remount per user so switching between profiles starts from a clean loading state
export default function Profile() {
  const { userId } = useParams();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "settings" ? "settings" : "profile";
  return <ProfilePage key={`${userId || "me"}:${initialTab}`} userId={userId} initialTab={initialTab} />;
}

function ProfilePage({ userId, initialTab }) {
  const navigate = useNavigate();
  const { userProfile, setUserProfile } = useContext(AuthContext);
  const toast = useToast();

  const isOwnProfile = !userId || userId === userProfile?.id || userId === userProfile?._id;

  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const fileInputRef = useRef(null);
  const openPhotoPicker = () => {
    if (!uploading) fileInputRef.current?.click();
  };

  useEffect(() => {
    let ignore = false;

    if (userId && !isOwnProfile) {
      getUserProfileApi(userId).then((profileResponse) => {
        if (ignore) return;
        if (profileResponse?.success === false || profileResponse?.error) {
          setLoadError(profileResponse?.message || profileResponse?.error || "Couldn't load this profile.");
          setLoading(false);
          return;
        }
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
        if (ignore) return;
        const postsList = postsResponse?.posts || postsResponse?.data?.posts || postsResponse?.data || [];
        setUserPosts(Array.isArray(postsList) ? postsList : []);
        setPostsLoading(false);
      });
    } else {
      getMyProfileApi().then((myProfileResponse) => {
        if (ignore) return;
        if (myProfileResponse?.success === false || myProfileResponse?.error) {
          setLoadError(myProfileResponse?.message || myProfileResponse?.error || "Couldn't load your profile.");
          setLoading(false);
          return;
        }
        const fetchedUserData = myProfileResponse?.data?.user || myProfileResponse?.user || myProfileResponse;
        const currentUserId = fetchedUserData?._id || fetchedUserData?.id || userProfile?.id || userProfile?._id;
        const finalPhoto = fetchedUserData?.photo || DEFAULT_API_AVATAR;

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
            if (ignore) return;
            const postsList = postsResponse?.posts || postsResponse?.data?.posts || postsResponse?.data || [];
            setUserPosts(Array.isArray(postsList) ? postsList : []);
            setPostsLoading(false);
          });
        } else {
          setPostsLoading(false);
        }
      });
    }
    return () => {
      ignore = true;
    };
    // The page remounts per userId (see Profile above), so this only needs to run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    setUserPosts((previousPosts) => applyPostUpdate(previousPosts, postId, updatedData));
  };


  const handleFileChange = async (event) => {
    if (!isOwnProfile) return;
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setUploading(true);
    if (fileInputRef.current) fileInputRef.current.value = "";

    const previousPhoto = profile?.photo;
    const previewUrl = URL.createObjectURL(selectedFile);
    const applyPhoto = (photo) => {
      setProfile((previousProfile) => ({ ...previousProfile, photo }));
      setUserProfile((previousProfile) => ({ ...previousProfile, photo }));
    };
    applyPhoto(previewUrl);

    const uploadResponse = await uploadProfilePhotoApi(selectedFile);
    const serverPhotoUrl = uploadResponse?.user?.photo || uploadResponse?.data?.user?.photo || uploadResponse?.data?.photo;
    const isSuccess =
      uploadResponse?.success === true ||
      uploadResponse?.message?.toLowerCase()?.includes("success") ||
      Boolean(serverPhotoUrl);

    if (isSuccess) {
      if (serverPhotoUrl) {
        applyPhoto(serverPhotoUrl);
        URL.revokeObjectURL(previewUrl);
      }
      toast.success("Profile photo updated!");
    } else {
      applyPhoto(previousPhoto);
      URL.revokeObjectURL(previewUrl);
      toast.error(uploadResponse?.message || "Photo upload failed. Please try again.");
    }
    setUploading(false);
  };

  const handleRemovePhoto = async () => {
    if (!isOwnProfile || uploading) return;
    setUploading(true);

    const previousPhoto = profile?.photo;
    const applyPhoto = (photo) => {
      setProfile((previousProfile) => ({ ...previousProfile, photo }));
      setUserProfile((previousProfile) => ({ ...previousProfile, photo }));
    };

    let uploadResponse;
    try {
      uploadResponse = await uploadProfilePhotoApi(await getDefaultAvatarFile());
    } catch (err) {
      uploadResponse = { success: false, message: err.message };
    }

    if (uploadResponse?.success === false) {
      applyPhoto(previousPhoto);
      toast.error(uploadResponse.message || "Couldn't remove the photo. Please try again.");
    } else {
      applyPhoto(DEFAULT_API_AVATAR);
      toast.success("Profile photo removed.");
    }
    setUploading(false);
  };

  const canRemovePhoto = isOwnProfile && hasCustomPhoto(userProfile?.photo || profile?.photo);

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

      {loadError ? (
        <div className="max-w-5xl mx-auto pt-16 px-4 flex flex-col items-center gap-4 text-center">
          <i className="fa-solid fa-user-slash text-4xl text-ink-faint" aria-hidden="true" />
          <p className="font-bold text-red-500">{loadError}</p>
          <Button icon="fa-solid fa-arrow-left" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      ) : loading ? (
        <div className="w-full min-h-screen bg-page animate-pulse max-w-5xl mx-auto pt-6 px-4">
          <div className="bg-surface h-[280px] w-full rounded-3xl mb-6" />
          <div className="bg-surface h-[350px] w-full rounded-3xl" />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-page w-full overflow-x-hidden font-sans py-4 transition-colors">
          <div className="max-w-5xl mx-auto px-0.5 sm:px-4">
            {/* ── BREADCRUMB & TABS HEADER ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-muted">
                <button
                  onClick={() => navigate(-1)}
                  className="hover:text-primary-ink flex items-center gap-1.5 transition-colors cursor-pointer bg-transparent border-none p-0 text-ink-muted"
                >
                  <i className="fa-solid fa-chevron-left text-xs" /> Back
                </button>
                <span className="text-slate-300">/</span>
                <span className="text-primary-ink font-extrabold flex items-center gap-1.5">
                  <i className="fa-regular fa-user" /> {profile?.name}
                </span>
              </div>

              {/* TABS (Only for Own Profile) */}
              {isOwnProfile && (
                <div className="bg-surface p-1.5 rounded-2xl border border-line shadow-sm flex gap-1 self-start sm:self-auto">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                      activeTab === "profile"
                        ? "bg-primary text-white shadow-md shadow-primary/20"
                        : "text-ink-muted hover:text-ink "
                    }`}
                  >
                    <i className="fa-regular fa-user text-xs" />
                    Profile
                  </button>
                  <button
                    onClick={() => setActiveTab("settings")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                      activeTab === "settings"
                        ? "bg-primary text-white shadow-md shadow-primary/20"
                        : "text-ink-muted hover:text-ink "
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
                    onChangePhoto={openPhotoPicker}
                    userPostsCount={userPosts.length}
                  />

                  {/* ── PROFILE INFORMATION SECTION ── */}
                  <ProfileInfo profile={profile} />

                  {/* ── USER POSTS SECTION ── */}
                  <div className="mb-12 mt-6">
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
                      <div className="bg-surface p-8 rounded-3xl border border-line text-center py-16 text-ink-faint font-medium">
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
                    <div className="bg-surface rounded-3xl p-8 border border-line shadow-sm flex flex-col items-center text-center">
                      <div
                        className="w-24 h-24 mb-5 rounded-full overflow-hidden ring-4 ring-primary/20 shadow-lg cursor-pointer relative group"
                        {...asButton(openPhotoPicker, "Change profile photo")}
                      >
                        {uploading ? (
                          <div className="w-full h-full flex items-center justify-center bg-surface-muted">
                            <i className="fa-solid fa-spinner fa-spin text-2xl text-primary-ink" />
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
                      <h4 className="text-lg font-bold text-ink mb-1">Profile Photo</h4>
                      <p className="text-xs text-ink-faint uppercase font-bold tracking-widest mb-5">Click photo or button to change</p>
                      <Button onClick={openPhotoPicker} isLoading={uploading} icon="fa-solid fa-cloud-arrow-up">
                        {uploading ? "Uploading..." : "Change Photo"}
                      </Button>
                      {canRemovePhoto && (
                        <Button variant="danger-outline" className="mt-3" icon="fa-solid fa-trash-can" onClick={handleRemovePhoto} disabled={uploading}>
                          Remove Photo
                        </Button>
                      )}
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

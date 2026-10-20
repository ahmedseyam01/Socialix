import { useContext, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ErrorState from "../ui/ErrorState";
import EmptyState from "../ui/EmptyState";
import PostList from "../PostList/PostList";
import ProfileHeaderCard from "./ProfileHeaderCard";
import ProfileInfo from "./ProfileInfo";
import ProfileSettings from "./ProfileSettings";
import useProfile from "./useProfile";
import useProfilePhoto from "./useProfilePhoto";
import { AuthContext } from "../../context/contexts";
import { idOf } from "../../api/normalize";

const TABS = [
  { key: "profile", label: "Profile", icon: "fa-regular fa-user" },
  { key: "settings", label: "Settings", icon: "fa-solid fa-sliders" },
];

const fadeIn = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } };

// Remount per user so switching between profiles starts from a clean loading state
export default function Profile() {
  const { userId } = useParams();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "settings" ? "settings" : "profile";
  return <ProfilePage key={`${userId || "me"}:${initialTab}`} userId={userId} initialTab={initialTab} />;
}

function ProfilePage({ userId, initialTab }) {
  const navigate = useNavigate();
  const { userProfile } = useContext(AuthContext);
  const isOwnProfile = !userId || userId === idOf(userProfile);
  const [activeTab, setActiveTab] = useState(isOwnProfile ? initialTab : "profile");

  const { profile, setProfile, error, isLoading, posts, setPosts, isPostsLoading, isFollowing, isFollowLoading, toggleFollow } =
    useProfile(userId, isOwnProfile);
  // Your own photo also lives in AuthContext (the navbar), which updates first
  const photo = isOwnProfile ? userProfile?.photo || profile?.photo : profile?.photo;
  const { inputRef, isUploading, openPicker, handleFileChange, removePhoto } = useProfilePhoto(photo, setProfile);

  if (error) {
    return (
      <div className="max-w-5xl mx-auto pt-16 px-4">
        <ErrorState icon="fa-solid fa-user-slash" message={error} onBack={() => navigate(-1)} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full animate-pulse max-w-5xl mx-auto pt-6 px-4" role="status" aria-label="Loading profile">
        <div className="bg-surface h-[280px] w-full rounded-3xl mb-6" />
        <div className="bg-surface h-[350px] w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full overflow-x-hidden py-4">
      {isOwnProfile && <input type="file" ref={inputRef} onChange={handleFileChange} accept="image/*" hidden />}

      <div className="max-w-5xl mx-auto px-0.5 sm:px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-bold text-ink-muted">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="hover:text-primary-ink flex items-center gap-1.5 transition-colors cursor-pointer bg-transparent border-none p-0 text-ink-muted"
            >
              <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true" /> Back
            </button>
            <span className="text-ink-faint" aria-hidden="true">/</span>
            <span className="text-primary-ink font-extrabold flex items-center gap-1.5">
              <i className="fa-regular fa-user" aria-hidden="true" /> {profile.name}
            </span>
          </nav>

          {isOwnProfile && (
            <div role="tablist" className="bg-surface p-1.5 rounded-2xl border border-line shadow-sm flex gap-1 self-start sm:self-auto">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer border-0 ${
                    activeTab === tab.key ? "bg-primary text-white shadow-md shadow-primary/20" : "bg-transparent text-ink-muted hover:text-ink"
                  }`}
                >
                  <i className={`${tab.icon} text-xs`} aria-hidden="true" />
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "settings" ? (
            <motion.div key="settings" {...fadeIn}>
              <ProfileSettings
                photo={photo}
                isUploading={isUploading}
                onChangePhoto={openPicker}
                onRemovePhoto={removePhoto}
              />
            </motion.div>
          ) : (
            <motion.div key="profile" {...fadeIn}>
              <ProfileHeaderCard
                profile={profile}
                userProfile={userProfile}
                isOwnProfile={isOwnProfile}
                isFollowing={isFollowing}
                isFollowLoading={isFollowLoading}
                onFollowToggle={toggleFollow}
                isUploading={isUploading}
                onChangePhoto={openPicker}
                postsCount={posts.length}
              />
              <ProfileInfo profile={profile} />
              <div className="mb-12 mt-6">
                <PostList
                  posts={posts}
                  setPosts={setPosts}
                  isLoading={isPostsLoading}
                  empty={<EmptyState icon="fa-regular fa-folder-open" title={`No posts published by ${profile.name?.split(" ")[0] || "this user"} yet.`} />}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

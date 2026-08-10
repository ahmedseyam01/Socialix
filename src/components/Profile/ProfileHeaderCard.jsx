import React from "react";
import { DEFAULT_API_AVATAR } from "../../Context/AuthContext";

export default function ProfileHeaderCard({
  profile,
  userProfile,
  isOwnProfile,
  isFollowing,
  followLoading,
  handleFollowToggle,
  uploading,
  fileInputRef,
  userPostsCount = 0,
}) {
  const statCards = [
    { label: "POSTS", value: userPostsCount, icon: "fa-regular fa-file-lines" },
    { label: "FOLLOWERS", value: profile?.followersCount ?? profile?.followers?.length ?? 0, icon: "fa-solid fa-users" },
    { label: "FOLLOWING", value: profile?.followingCount ?? profile?.following?.length ?? 0, icon: "fa-regular fa-user" },
  ];

  return (
    <div className="bg-white dark:bg-[#0c1021] rounded-3xl shadow-sm border border-gray-100 dark:border-[#161b36] p-4 sm:p-6 md:p-8 mb-6 relative overflow-hidden">
      {profile?.coverPhoto ? (
        <>
          {/* Cover Image Banner */}
          <div className="h-36 sm:h-44 md:h-52 rounded-2xl overflow-hidden mb-6 relative shadow-inner">
            <img src={profile.coverPhoto} alt="Cover Banner" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </div>

          {/* User Profile Info & Follow Row with Overlapping Avatar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 -mt-14 sm:-mt-16 md:-mt-20 px-1 sm:px-2 md:px-4 relative z-10">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 sm:gap-6 text-center md:text-left">
              {/* Circle Avatar — with white ring on cover */}
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full ring-4 sm:ring-8 ring-white dark:ring-[#0c1021] shadow-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 relative group ${
                  isOwnProfile ? "cursor-pointer" : ""
                }`}
                onClick={() => isOwnProfile && !uploading && fileInputRef.current?.click()}
                title={isOwnProfile ? "Click to change profile photo" : profile?.name}
              >
                {uploading ? (
                  <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                    <i className="fa-solid fa-spinner fa-spin text-2xl text-[#016630]" />
                  </div>
                ) : (
                  <img
                    src={(isOwnProfile ? (userProfile?.photo || profile?.photo) : profile?.photo) || DEFAULT_API_AVATAR}
                    alt={profile?.name || "User"}
                    onError={(e) => { if (e.target.src !== DEFAULT_API_AVATAR) e.target.src = DEFAULT_API_AVATAR; }}
                    className="w-full h-full object-cover"
                  />
                )}
                {isOwnProfile && !uploading && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
                    <i className="fa-solid fa-camera text-lg" />
                    <span className="text-xs font-bold">Change</span>
                  </div>
                )}
              </div>

              <div className="pb-1 sm:pb-2">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {profile?.name}
                </h1>
                <div className="w-12 sm:w-14 h-1 bg-[#016630] dark:bg-emerald-400 rounded-full my-1.5 sm:my-2 mx-auto md:mx-0" />
                <p className="text-slate-400 dark:text-slate-400 font-bold text-sm sm:text-base">
                  @{profile?.username || profile?.name?.toLowerCase()?.replace(/\s+/g, "")}
                </p>
              </div>
            </div>

            {/* Follow Button (Shown for other users) */}
            {!isOwnProfile && (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading}
                className={`font-extrabold px-6 sm:px-7 py-2.5 rounded-full shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm transition-all active:scale-95 cursor-pointer self-center md:self-end disabled:opacity-50 ${
                  isFollowing
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-[#016630] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                    : "bg-[#016630] hover:bg-[#014d24] text-white"
                }`}
              >
                {followLoading ? (
                  <i className="fa-solid fa-spinner fa-spin text-xs" />
                ) : (
                  <i className={`fa-solid ${isFollowing ? "fa-user-check" : "fa-user-plus"} text-xs`} />
                )}
                <span>
                  {followLoading ? "Processing..." : isFollowing ? "Following" : "Follow"}
                </span>
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Subtle accent bar at the top for profiles WITHOUT cover */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-950 via-[#016630] to-slate-900 rounded-t-3xl" />

          {/* User Profile Info & Follow Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 pt-2 sm:pt-4 px-1 sm:px-2 md:px-4">
            <div className="flex flex-col md:flex-row items-center md:items-center gap-4 sm:gap-6 text-center md:text-left">
              {/* Circle Avatar — clickable for own profile */}
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full ring-4 ring-[#016630]/30 dark:ring-emerald-500/30 shadow-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 relative group ${
                  isOwnProfile ? "cursor-pointer" : ""
                }`}
                onClick={() => isOwnProfile && !uploading && fileInputRef.current?.click()}
                title={isOwnProfile ? "Click to change profile photo" : profile?.name}
              >
                {uploading ? (
                  <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                    <i className="fa-solid fa-spinner fa-spin text-2xl text-[#016630]" />
                  </div>
                ) : (
                  <img
                    src={(isOwnProfile ? (userProfile?.photo || profile?.photo) : profile?.photo) || DEFAULT_API_AVATAR}
                    alt={profile?.name || "User"}
                    onError={(e) => { if (e.target.src !== DEFAULT_API_AVATAR) e.target.src = DEFAULT_API_AVATAR; }}
                    className="w-full h-full object-cover"
                  />
                )}
                {isOwnProfile && !uploading && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
                    <i className="fa-solid fa-camera text-lg" />
                    <span className="text-xs font-bold">Change</span>
                  </div>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {profile?.name}
                </h1>
                <div className="w-12 sm:w-14 h-1 bg-[#016630] dark:bg-emerald-400 rounded-full my-1.5 sm:my-2 mx-auto md:mx-0" />
                <p className="text-slate-400 dark:text-slate-400 font-bold text-sm sm:text-base">
                  @{profile?.username || profile?.name?.toLowerCase()?.replace(/\s+/g, "")}
                </p>
              </div>
            </div>

            {/* Follow Button (Shown for other users) */}
            {!isOwnProfile && (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading}
                className={`font-extrabold px-6 sm:px-7 py-2.5 rounded-full shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm transition-all active:scale-95 cursor-pointer self-center md:self-auto disabled:opacity-50 ${
                  isFollowing
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-[#016630] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                    : "bg-[#016630] hover:bg-[#014d24] text-white"
                }`}
              >
                {followLoading ? (
                  <i className="fa-solid fa-spinner fa-spin text-xs" />
                ) : (
                  <i className={`fa-solid ${isFollowing ? "fa-user-check" : "fa-user-plus"} text-xs`} />
                )}
                <span>
                  {followLoading ? "Processing..." : isFollowing ? "Following" : "Follow"}
                </span>
              </button>
            )}
          </div>
        </>
      )}

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 mt-6 sm:mt-8 px-0 sm:px-2 md:px-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-slate-50/80 dark:bg-[#060813] border border-slate-100 dark:border-[#161b36] p-2.5 sm:p-4 md:p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-100/60 dark:hover:bg-[#12172e] transition-colors min-w-0">
            <span className="text-xl sm:text-3xl md:text-4xl font-black text-[#016630] dark:text-emerald-400 tracking-tight leading-none mb-2 sm:mb-3">{stat.value}</span>
            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-400 text-[9px] sm:text-[10px] md:text-[11px] font-bold uppercase tracking-wider overflow-hidden">
              <i className={`${stat.icon} text-[10px] sm:text-xs text-slate-400 dark:text-slate-400 shrink-0`} />
              <span className="truncate">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

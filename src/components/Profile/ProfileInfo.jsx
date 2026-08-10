import React from "react";

function formatBirthOrMemberDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "—";
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

function formatGender(gender) {
  if (!gender) return "—";
  return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
}

export default function ProfileInfo({ profile }) {
  const infoItems = [
    {
      label: "Username",
      value: `@${profile?.username || profile?.name?.toLowerCase()?.replace(/\s+/g, "")}`,
    },
    {
      label: "Full Name",
      value: profile?.name || "—",
    },
    {
      label: "Email Address",
      value: profile?.email || "—",
      isBreakAll: true,
    },
    {
      label: "Date of Birth",
      value: formatBirthOrMemberDate(profile?.dateOfBirth),
    },
    {
      label: "Gender",
      value: formatGender(profile?.gender),
    },
    {
      label: "Member Since",
      value: formatBirthOrMemberDate(profile?.createdAt),
    },
  ];

  return (
    <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-[#161b36] shadow-sm mb-6">
      <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6">
        Profile Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {infoItems.map((item) => (
          <div
            key={item.label}
            className="bg-[#f4f7fa] dark:bg-[#060813] border border-transparent dark:border-[#161b36] p-5 rounded-2xl flex flex-col justify-center"
          >
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-1">
              {item.label}
            </span>
            <span className={`text-[#016630] dark:text-emerald-400 font-extrabold text-base ${item.isBreakAll ? "break-all" : ""}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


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
    <div className="bg-surface rounded-3xl p-6 md:p-8 border border-line shadow-sm mb-6">
      <h3 className="text-xl md:text-2xl font-extrabold text-ink tracking-tight mb-6">
        Profile Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {infoItems.map((item) => (
          <div
            key={item.label}
            className="bg-surface-muted border border-transparent p-5 rounded-2xl flex flex-col justify-center"
          >
            <span className="text-xs font-bold text-ink-faint uppercase tracking-wider mb-1">
              {item.label}
            </span>
            <span className={`text-primary-ink font-extrabold text-base ${item.isBreakAll ? "break-all" : ""}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../ui/PageHeader";
import Card from "../ui/Card";
import Button from "../ui/Button";

const FAQ_SECTIONS = [
  {
    title: "Account",
    icon: "fa-regular fa-user",
    items: [
      {
        q: "How do I change my profile photo?",
        a: "Open your profile, go to the Settings tab, and click Change Photo. To go back to the default avatar, click Remove Photo.",
        link: { to: "/profile?tab=settings", label: "Open profile settings" },
      },
      {
        q: "How do I change my password?",
        a: "Go to Profile → Settings → Change Password. You'll need your current password. You stay logged in afterwards.",
        link: { to: "/change-password", label: "Change password" },
      },
      {
        q: "I forgot my password. What can I do?",
        a: "Password reset by email isn't available yet. If you're still logged in somewhere, change your password from there.",
      },
      {
        q: "How do I log out?",
        a: "Click your avatar in the top navigation bar and choose Log Out. This also clears your data from this browser.",
      },
    ],
  },
  {
    title: "Posts",
    icon: "fa-regular fa-file-lines",
    items: [
      {
        q: "How do I create a post?",
        a: "Write in the box at the top of the Home feed, optionally add a photo or emoji, then press Post.",
        link: { to: "/", label: "Go to Home" },
      },
      {
        q: "How do I edit or delete my post?",
        a: "Click the ⋯ menu on your post and choose Edit Post or Delete Post. You can only change your own posts.",
        link: { to: "/my-posts", label: "See my posts" },
      },
      {
        q: "Where are the posts I saved?",
        a: "Click the bookmark icon on any post to save it. All saved posts are under Saved in the left menu.",
        link: { to: "/saved", label: "Open saved posts" },
      },
    ],
  },
  {
    title: "People & notifications",
    icon: "fa-solid fa-users",
    items: [
      {
        q: "How do I find people to follow?",
        a: "Open Community to browse suggested people, then press Follow.",
        link: { to: "/suggestions", label: "Open Community" },
      },
      {
        q: "How do notifications work?",
        a: "You get notified when someone likes or comments on your posts, or follows you. Click a notification to open it; use Mark all read to clear the badge.",
        link: { to: "/notifications", label: "Open notifications" },
      },
    ],
  },
];

export default function HelpCenter() {
  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState(null);

  const search = query.trim().toLowerCase();
  const sections = FAQ_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !search || item.q.toLowerCase().includes(search) || item.a.toLowerCase().includes(search)
    ),
  })).filter((section) => section.items.length > 0);

  return (
    <div className="w-full flex flex-col gap-6 max-w-2xl mx-auto py-2">
      <PageHeader
        icon="fa-regular fa-circle-question"
        iconClassName="bg-purple-50 dark:bg-purple-950/40 text-purple-500"
        title="Help Center"
        subtitle="Answers to common questions"
      >
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint text-sm" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles..."
            aria-label="Search help articles"
            className="w-full bg-surface-muted border border-line rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-primary transition-colors"
          />
        </div>
      </PageHeader>

      {/* FAQ */}
      {sections.length === 0 ? (
        <Card className="text-center text-ink-muted">No articles match “{query}”.</Card>
      ) : (
        sections.map((section) => (
          <Card as="section" key={section.title} padded={false} className="p-3">
            <h2 className="flex items-center gap-2 px-3 pt-2 pb-3 text-xs font-black uppercase tracking-widest text-ink-faint">
              <i className={section.icon} aria-hidden="true" />
              {section.title}
            </h2>
            {section.items.map((item) => {
              const key = `${section.title}:${item.q}`;
              const isOpen = openKey === key || Boolean(search);
              return (
                <div key={key} className="border-t border-line first-of-type:border-t-0">
                  <button
                    onClick={() => setOpenKey(openKey === key ? null : key)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-3 py-3.5 text-left font-bold text-md text-ink hover:text-primary-ink bg-transparent border-0 cursor-pointer"
                  >
                    {item.q}
                    <i
                      className={`fa-solid fa-chevron-down text-xs text-ink-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-4 text-sm text-ink-soft leading-relaxed">
                      <p>{item.a}</p>
                      {item.link && (
                        <Link
                          to={item.link.to}
                          className="inline-flex items-center gap-1.5 mt-2 font-bold text-primary-ink no-underline hover:underline"
                        >
                          {item.link.label} <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        ))
      )}

      {/* Still need help */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-extrabold text-ink">Didn't find your answer?</h2>
          <p className="text-sm text-ink-muted">Tell us what went wrong and we'll look into it.</p>
        </div>
        <Button to="/report" icon="fa-regular fa-flag" className="shrink-0">
          Report a problem
        </Button>
      </Card>
    </div>
  );
}

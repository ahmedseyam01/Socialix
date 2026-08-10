import React from "react";

export default function ProfileSecurity() {
  const fields = [
    { label: "Current Master Key", placeholder: "••••••••", type: "password" },
    { label: "Target New Key", placeholder: "••••••••", type: "password" },
    { label: "Confirm Alignment", placeholder: "••••••••", type: "password" },
  ];

  return (
    <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-8 border border-gray-100 dark:border-[#161b36] shadow-sm">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-slate-50 dark:bg-[#052317] text-[#016630] dark:text-[#10b981] rounded-2xl flex items-center justify-center text-lg border border-transparent dark:border-[#07422b]">
          <i className="fa-solid fa-shield-halved" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
          Security Protocols
        </h3>
      </div>

      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((input, idx) => (
            <div key={input.label} className={`space-y-1.5 ${idx === 0 ? "md:col-span-1" : ""}`}>
              <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest ml-1">
                {input.label}
              </label>
              <input
                type={input.type}
                placeholder={input.placeholder}
                className="w-full bg-slate-50 dark:bg-[#060813] border border-slate-100 dark:border-[#161b36] rounded-2xl px-6 py-3.5 text-[15px] font-bold text-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-[#016630]/10 focus:border-[#016630]/20 transition-all dark:placeholder-gray-500"
              />
            </div>
          ))}
        </div>
        <button className="bg-[#016630] hover:bg-[#014d24] text-white font-bold px-8 py-3 rounded-2xl shadow-sm transition-colors active:scale-95 text-sm mt-2 cursor-pointer border-0">
          Rewrite Key
        </button>
      </form>
    </div>
  );
}

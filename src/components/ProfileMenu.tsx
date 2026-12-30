
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";



type ProfileMenuProps = {
  fullName: string;
  logoutAction: () => Promise<void>;
  avatarUrl?: string | null;
};

export default function ProfileMenu({
  fullName,
  logoutAction,
  avatarUrl,
}: ProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
  function handleEscape(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  window.addEventListener("keydown", handleEscape);

  return () => {
    window.removeEventListener("keydown", handleEscape);
  };
}, []);

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        className="group flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] py-1.5 pl-1.5 pr-3 text-[var(--card-text)] shadow-sm transition-all duration-200 hover:border-[var(--gold)] hover:shadow-md"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--terracotta)] text-sm font-bold text-white ring-2 ring-[var(--card)]">
  {avatarUrl ? (
    <img
      src={avatarUrl}
      alt={`${fullName}'s profile`}
      className="h-full w-full object-cover"
    />
  ) : (
    initials || "S"
  )}
</span>

        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">
          {fullName}
        </span>

        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close profile menu"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div
            role="menu"
            className="absolute right-0 z-50 mt-3 w-60 origin-top-right animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--card-text)] shadow-2xl"
          >
            <div className="border-b border-[var(--border)] px-3 py-3">
              <p className="text-xs text-[var(--muted)]">
                Signed in as
              </p>
              <p className="mt-1 truncate text-sm font-bold text-[var(--heading)]">
                {fullName}
              </p>
            </div>


<div className="mt-2 space-y-1">
  <Link
    href="/profile"
    role="menuitem"
    aria-current={pathname === "/profile" ? "page" : undefined}
    onClick={() => setIsOpen(false)}
    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
      pathname === "/profile"
        ? "bg-[var(--paper)] font-semibold text-[var(--terracotta)]"
        : "hover:bg-[var(--paper)] hover:text-[var(--terracotta)]"
    }`}
  >
    <UserRound size={18} />
    My Profile
  </Link>

  <Link
    href="/settings"
    role="menuitem"
    aria-current={pathname === "/settings" ? "page" : undefined}
    onClick={() => setIsOpen(false)}
    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
      pathname === "/settings"
        ? "bg-[var(--paper)] font-semibold text-[var(--terracotta)]"
        : "hover:bg-[var(--paper)] hover:text-[var(--terracotta)]"
    }`}
  >
    <Settings size={18} />
    Settings
  </Link>
</div>


            <div className="my-2 border-t border-[var(--border)]" />

            <form action={logoutAction}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut size={18} />
                Log Out
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

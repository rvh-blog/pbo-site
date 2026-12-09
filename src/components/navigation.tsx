"use client";

import { LeagueLink as Link } from "./league-context";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Search } from "./search";
import { AuthModal } from "./auth-modal";

interface AuthUser {
  type: "coach" | "spectator";
  id: number;
  name: string;
  isMod: boolean;
}

interface FeatureSettings {
  tradeBlockEnabled: boolean;
  speedToursEnabled: boolean;
}

const navItems = [
  { href: "/seasons", label: "Seasons" },
  { href: "/coaches", label: "Coaches" },
  { href: "/speed-tours", label: "Speed Tours" },
  { href: "/matchup-prep", label: "Game Prep" },
  { href: "/pick-ems", label: "Pick-Ems" },
  { href: "/fantasy", label: "Fantasy" },
  { href: "/blog", label: "Blog" },
  { href: "/leaderboards", label: "PBO Stats" },
];

const matchPrepLinks = [
  { href: "/matchup-prep", label: "Matchup Prep" },
  { href: "/draft-planner", label: "Free Agency" },
  { href: "/trade-block", label: "Trade Block" },
  { href: "/analyzer", label: "Replay Analyzer" },
];

const seasonsLinks = [
  { href: "/seasons", label: "All Seasons" },
  { href: "/playoffs", label: "Playoff Hub" },
];

const speedToursLinks = [
  { href: "/speed-tours", label: "Current Speed Tours" },
  { href: "/speed-tours?past=true", label: "Past Speed Tours" },
];

const pboStatsLinks = [
  { href: "/leaderboards", label: "Rankings & Stats" },
  { href: "/experimental-stats", label: "Experimental Stats" },
  { href: "/compare", label: "Compare Coaches & Pokémon" },
  { href: "/leaderboards/comprehensive", label: "Detailed Rankings" },
  { href: "/battle-record", label: "Coach & League Records" },
  { href: "/battle-record?tab=move-usage", label: "Move Usage" },
  { href: "/leaderboards/items", label: "Item Usage" },
];

export function Navigation() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [activeDivision, setActiveDivision] = useState<{ seasonId: number; divisionId: number } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [personaOpen, setPersonaOpen] = useState(false);
  const [mobileSeasonsOpen, setMobileSeasonsOpen] = useState(false);
  const [mobileSpeedToursOpen, setMobileSpeedToursOpen] = useState(false);
  const [mobileMatchPrepOpen, setMobileMatchPrepOpen] = useState(false);
  const [mobilePboStatsOpen, setMobilePboStatsOpen] = useState(false);
  const [tabletSeasonsOpen, setTabletSeasonsOpen] = useState(false);
  const [tabletSpeedToursOpen, setTabletSpeedToursOpen] = useState(false);
  const [tabletMatchPrepOpen, setTabletMatchPrepOpen] = useState(false);
  const [tabletPboStatsOpen, setTabletPboStatsOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [featureSettings, setFeatureSettings] = useState<FeatureSettings>({
    tradeBlockEnabled: true,
    speedToursEnabled: false,
  });
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavigationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.add("theme-ready");
    const frame = requestAnimationFrame(() => {
      setIsLightMode(document.documentElement.dataset.theme === "light");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusableSelector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(", ");

    function getFocusableElements() {
      return Array.from(
        mobileNavigationRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []
      ).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
    }

    const focusFrame = requestAnimationFrame(() => {
      getFocusableElements()[0]?.focus();
    });

    function handleMobileMenuKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements();
      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      const focusIsOutsideMenu = !mobileNavigationRef.current?.contains(activeElement);

      if (event.shiftKey && (activeElement === firstElement || focusIsOutsideMenu)) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && (activeElement === lastElement || focusIsOutsideMenu)) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleMobileMenuKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleMobileMenuKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!personaOpen) return;

    function closeAccountMenuOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPersonaOpen(false);
        requestAnimationFrame(() => accountButtonRef.current?.focus());
      }
    }

    document.addEventListener("keydown", closeAccountMenuOnEscape);
    return () => document.removeEventListener("keydown", closeAccountMenuOnEscape);
  }, [personaOpen]);

  function toggleTheme() {
    const nextIsLight = !isLightMode;
    const nextTheme = nextIsLight ? "light" : "dark";
    setIsLightMode(nextIsLight);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("pbo-theme", nextTheme);
  }

  const themeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
      aria-label={isLightMode ? "Switch to dark mode" : "Switch to light mode"}
      title={isLightMode ? "Dark mode" : "Light mode"}
    >
      {isLightMode ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21.752 15.002A9 9 0 1112.998 2.248 7 7 0 0021.752 15.002z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364-.707.707M6.343 17.657l-.707.707m12.728 0-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )}
    </button>
  );

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          setAuthUser(data.user);
        }
        if (data.activeDivision) {
          setActiveDivision(data.activeDivision);
        }
      } catch {
        // Not authenticated
      }
    }
    checkAuth();
  }, []);

  useEffect(() => {
    async function fetchFeatureSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (!res.ok) return;
        const data = await res.json();
        setFeatureSettings({
          tradeBlockEnabled: data.tradeBlockEnabled !== false,
          speedToursEnabled: data.speedToursEnabled === true,
        });
      } catch {
        // Keep features visible if settings cannot be loaded.
      }
    }

    fetchFeatureSettings();
  }, []);

  const visibleNavItems = navItems.filter(
    (item) => item.href !== "/speed-tours" || featureSettings.speedToursEnabled,
  );
  const visibleMatchPrepLinks = matchPrepLinks.filter(
    (item) => item.href !== "/trade-block" || featureSettings.tradeBlockEnabled,
  );
  const visiblePboStatsLinks = pboStatsLinks;
  const matchPrepActive =
    pathname === "/matchup-prep" ||
    pathname.startsWith("/draft-planner") ||
    pathname.startsWith("/analyzer");
  const seasonsActive = pathname === "/seasons" || pathname.startsWith("/seasons/") || pathname === "/playoffs";
  const pboStatsActive = pathname === "/leaderboards" || pathname.startsWith("/leaderboards/") || pathname === "/battle-record" || pathname.startsWith("/battle-record/") || pathname === "/compare" || pathname.startsWith("/compare/") || pathname === "/experimental-stats" || pathname.startsWith("/experimental-stats/");
  const userInitial = authUser?.name.trim().charAt(0).toUpperCase() ?? "";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    setActiveDivision(null);
    setPersonaOpen(false);
    setMobileMenuOpen(false);
    requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
  }

  async function handleAuthSuccess(user: AuthUser) {
    setAuthUser(user);
    setShowAuthModal(false);
    // Fetch active division for the newly logged-in user
    if (user.type === "coach") {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.activeDivision) {
          setActiveDivision(data.activeDivision);
        }
      } catch {
        // Ignore
      }
    }
  }

  function closeMobileMenuForNavigation() {
    setMobileMenuOpen(false);
    requestAnimationFrame(() => document.getElementById("main-content")?.focus());
  }

  return (
    <nav className="readable-content site-navigation sticky top-0 z-50 border-b-4 border-[var(--background-tertiary)] bg-[var(--background-secondary)]/90 shadow-xl backdrop-blur-md">
      <div className="container relative mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3" onClick={closeMobileMenuForNavigation}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-white/20 bg-[#dc143c] shadow-[4px_4px_0px_#8b0a1a] transition-all group-hover:translate-y-1 group-hover:shadow-none sm:h-10 sm:w-10">
            {/* Pokeball Icon */}
            <div className="w-6 h-6 rounded-full border-2 border-white relative bg-[#dc143c] overflow-hidden">
              <div className="absolute bottom-0 w-full h-1/2 bg-white border-t-2 border-white" />
              <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full border-2 border-[#dc143c] -translate-x-1/2 -translate-y-1/2 z-10" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-pixel text-xs text-[var(--foreground)] group-hover:text-[var(--primary-light)] transition-colors">
              PBO
            </span>
            <span className="text-[10px] font-bold text-[var(--foreground-subtle)] uppercase tracking-widest hidden sm:block">
              Draft League
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="desktop-primary-navigation absolute left-1/2 -translate-x-1/2 items-center gap-5 xl:gap-6">
          {visibleNavItems.map((item) => {
            const isActive = item.href === "/matchup-prep"
              ? matchPrepActive
              : item.href === "/seasons"
                ? seasonsActive
              : item.href === "/speed-tours"
                ? pathname.startsWith("/speed-tours")
              : pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

            if (item.href === "/seasons") {
              return (
                <div key={item.href} className="group relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 font-bold uppercase text-sm tracking-wide transition-all ${
                      seasonsActive
                        ? "text-[var(--foreground)] underline decoration-yellow-300 decoration-2 underline-offset-4"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline hover:decoration-yellow-300 hover:decoration-2 hover:underline-offset-4"
                    }`}
                  >
                    {item.label}
                    <svg className="h-3 w-3 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div className="invisible absolute left-1/2 top-full z-50 w-44 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-lg border-2 border-[var(--background-tertiary)] bg-[var(--background-secondary)] p-1 shadow-xl" role="menu">
                      {seasonsLinks.map((subItem) => (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          role="menuitem"
                          className={`block rounded px-3 py-2 text-xs font-bold uppercase transition-colors ${
                            pathname === subItem.href || (subItem.href === "/seasons" && pathname.startsWith("/seasons/"))
                              ? "bg-[var(--background-tertiary)] text-white"
                              : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                          }`}
                        >
                          {subItem.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            if (item.href === "/speed-tours") {
              return (
                <div key={item.href} className="group relative">
                  <button type="button" aria-haspopup="menu" className={`inline-flex items-center gap-1 font-bold uppercase text-sm tracking-wide transition-all ${pathname.startsWith("/speed-tours") ? "text-[var(--foreground)] underline decoration-yellow-300 decoration-2 underline-offset-4" : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline hover:decoration-yellow-300 hover:decoration-2 hover:underline-offset-4"}`}>
                    {item.label}
                    <svg className="h-3 w-3 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" /></svg>
                  </button>
                  <div className="invisible absolute left-1/2 top-full z-50 w-52 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-lg border-2 border-[var(--background-tertiary)] bg-[var(--background-secondary)] p-1 shadow-xl" role="menu">
                      {speedToursLinks.map((subItem) => <Link key={subItem.href} href={subItem.href} role="menuitem" className={`block rounded px-3 py-2 text-xs font-bold uppercase transition-colors ${pathname === "/speed-tours" && subItem.href === "/speed-tours" ? "bg-[var(--background-tertiary)] text-white" : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"}`}>{subItem.label}</Link>)}
                    </div>
                  </div>
                </div>
              );
            }

            if (item.href === "/matchup-prep") {
              return (
                <div key={item.href} className="group relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 font-bold uppercase text-sm tracking-wide transition-all ${
                      isActive
                        ? "text-[var(--foreground)] underline decoration-yellow-300 decoration-2 underline-offset-4"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline hover:decoration-yellow-300 hover:decoration-2 hover:underline-offset-4"
                    }`}
                  >
                    {item.label}
                    <svg className="h-3 w-3 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div className="invisible absolute left-1/2 top-full z-50 w-44 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-lg border-2 border-[var(--background-tertiary)] bg-[var(--background-secondary)] p-1 shadow-xl" role="menu">
                      {visibleMatchPrepLinks.map((subItem) => {
                        const subActive = pathname === subItem.href || pathname.startsWith(`${subItem.href}/`);
                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            role="menuitem"
                            className={`block rounded px-3 py-2 text-xs font-bold uppercase transition-colors ${
                              subActive
                                ? "bg-[var(--background-tertiary)] text-white"
                                : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            if (item.href === "/leaderboards") {
              return (
                <div key={item.href} className="group relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-1 font-bold uppercase text-sm tracking-wide transition-all ${
                      pboStatsActive
                        ? "text-[var(--foreground)] underline decoration-yellow-300 decoration-2 underline-offset-4"
                        : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline hover:decoration-yellow-300 hover:decoration-2 hover:underline-offset-4"
                    }`}
                  >
                    {item.label}
                    <svg className="h-3 w-3 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-lg border-2 border-[var(--background-tertiary)] bg-[var(--background-secondary)] p-1 shadow-xl" role="menu">
                      {visiblePboStatsLinks.map((subItem) => (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          role="menuitem"
                          className={`block rounded px-3 py-2 text-xs font-bold uppercase transition-colors ${
                            pathname === subItem.href || (subItem.href !== "/leaderboards" && pathname.startsWith(`${subItem.href}/`))
                              ? "bg-[var(--background-tertiary)] text-white"
                              : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                          }`}
                        >
                          {subItem.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-bold uppercase text-sm tracking-wide transition-all ${
                  isActive
                    ? "text-[var(--foreground)] underline decoration-yellow-300 decoration-2 underline-offset-4"
                    : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:underline hover:decoration-yellow-300 hover:decoration-2 hover:underline-offset-4"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="desktop-navigation-actions items-center gap-3">
          <Search />

          {themeToggle}

          {/* Persona Button */}
          <div className="relative">
            <button
              ref={accountButtonRef}
              type="button"
              onClick={() => setPersonaOpen(!personaOpen)}
              className={`relative p-2 rounded-lg transition-colors ${
                authUser
                  ? "text-[var(--accent)] hover:bg-[var(--accent)]/10"
                  : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)]"
              }`}
              aria-label="Account"
              aria-expanded={personaOpen}
              aria-controls="account-menu"
            >
              {authUser ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">
                  {userInitial}
                </span>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
              {authUser && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[var(--success)] ring-2 ring-[var(--background-secondary)]" />
              )}
            </button>

            {/* Dropdown */}
            {personaOpen && (
              <>
                {/* Backdrop to close */}
                <div className="fixed inset-0 z-40" onClick={() => setPersonaOpen(false)} />

                <div
                  id="account-menu"
                  role="region"
                  aria-label="Account menu"
                  className="absolute right-0 top-full mt-2 w-56 rounded-lg bg-[var(--background-secondary)] border-2 border-[var(--background-tertiary)] shadow-xl z-50 overflow-hidden"
                >
                  {authUser ? (
                    <div className="p-3 space-y-3">
                      {/* User info */}
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--foreground)] truncate">{authUser.name}</div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-[var(--foreground-muted)] uppercase">
                              {authUser.type}
                            </span>
                            {authUser.isMod && (
                              <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-[var(--accent)]/20 text-[var(--accent)] uppercase">
                                MOD
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Links */}
                      <div className="border-t border-[var(--background-tertiary)] pt-2 space-y-1">
                        {authUser.type === "coach" && (
                          <Link
                            href={`/coaches/${authUser.id}`}
                            onClick={() => setPersonaOpen(false)}
                            className="flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs font-bold text-[var(--foreground-muted)] hover:text-white hover:bg-[var(--background-tertiary)] transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            My Coach Page
                          </Link>
                        )}
                        {activeDivision && (
                          <Link
                            href={`/seasons/${activeDivision.seasonId}/divisions/${activeDivision.divisionId}`}
                            onClick={() => setPersonaOpen(false)}
                            className="flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs font-bold text-[var(--foreground-muted)] hover:text-white hover:bg-[var(--background-tertiary)] transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            My Division
                          </Link>
                        )}
                        {authUser.isMod && (
                          <Link
                            href="/admin"
                            onClick={() => setPersonaOpen(false)}
                            className="flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs font-bold text-[var(--foreground-muted)] hover:text-white hover:bg-[var(--background-tertiary)] transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Admin Dashboard
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs font-bold text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Log Out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3">
                      <button
                        onClick={() => {
                          setPersonaOpen(false);
                          setShowAuthModal(true);
                        }}
                        className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-bold bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Log In / Sign Up
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

        </div>

        {/* Mobile: Search + Menu Button */}
        <div className="compact-navigation-actions shrink-0 items-center gap-0.5 sm:gap-1">
          <Search />
          {themeToggle}
          {authUser && (
            <span className="hidden h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-xs font-bold text-[var(--accent)] min-[400px]:flex">
              {userInitial}
            </span>
          )}
          <button
            type="button"
            ref={mobileMenuButtonRef}
            className="flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-[var(--foreground-muted)] transition-colors hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-controls="mobile-navigation"
            aria-expanded={mobileMenuOpen}
          >
          {mobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
          <span className="text-xs font-bold uppercase tracking-wide">Menu</span>
        </button>
        </div>
      </div>

      {/* Tablet navigation keeps primary destinations visible without crowding the header. */}
      <div className="tablet-primary-navigation flex-col border-t border-[var(--background-tertiary)] bg-[var(--background-secondary)]/95">
        <div className="container mx-auto flex gap-1 overflow-x-auto px-4 py-1.5 sm:px-6" aria-label="Primary navigation">
          {visibleNavItems.map((item) => {
            const isActive = item.href === "/matchup-prep"
              ? matchPrepActive
              : item.href === "/seasons"
                ? seasonsActive
              : item.href === "/speed-tours"
                ? pathname.startsWith("/speed-tours")
              : item.href === "/leaderboards"
                ? pboStatsActive
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            if (item.href === "/seasons") {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setTabletSeasonsOpen((open) => !open);
                    setTabletMatchPrepOpen(false);
                    setTabletPboStatsOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={tabletSeasonsOpen}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                    isActive
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                      : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                  <svg className={`h-3 w-3 transition-transform ${tabletSeasonsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              );
            }

            if (item.href === "/speed-tours") {
              return (
                <button key={item.href} type="button" onClick={() => { setTabletSpeedToursOpen((open) => !open); setTabletSeasonsOpen(false); setTabletMatchPrepOpen(false); setTabletPboStatsOpen(false); }} aria-haspopup="menu" aria-expanded={tabletSpeedToursOpen} className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${isActive ? "bg-[var(--background-tertiary)] text-[var(--foreground)]" : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"}`}>
                  {item.label}<svg className={`h-3 w-3 transition-transform ${tabletSpeedToursOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" /></svg>
                </button>
              );
            }

            if (item.href === "/matchup-prep") {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setTabletMatchPrepOpen((open) => !open);
                    setTabletSeasonsOpen(false);
                    setTabletPboStatsOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={tabletMatchPrepOpen}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                    isActive
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                      : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                  <svg className={`h-3 w-3 transition-transform ${tabletMatchPrepOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              );
            }

            if (item.href === "/leaderboards") {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setTabletPboStatsOpen((open) => !open);
                    setTabletSeasonsOpen(false);
                    setTabletMatchPrepOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={tabletPboStatsOpen}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                    isActive
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                      : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                  <svg className={`h-3 w-3 transition-transform ${tabletPboStatsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenuForNavigation}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  isActive
                    ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                    : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        {tabletSeasonsOpen && (
          <div className="container mx-auto flex gap-1 overflow-x-auto border-t border-[var(--background-tertiary)] px-4 py-1.5 sm:px-6" role="menu" aria-label="Seasons">
            {seasonsLinks.map((subItem) => (
              <Link
                key={subItem.href}
                href={subItem.href}
                role="menuitem"
                onClick={() => setTabletSeasonsOpen(false)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase transition-colors ${
                  pathname === subItem.href || (subItem.href === "/seasons" && pathname.startsWith("/seasons/"))
                    ? "bg-[var(--background-tertiary)] text-white"
                    : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                }`}
              >
                {subItem.label}
              </Link>
            ))}
          </div>
        )}
        {tabletSpeedToursOpen && (
          <div className="container mx-auto flex gap-1 overflow-x-auto border-t border-[var(--background-tertiary)] px-4 py-1.5 sm:px-6" role="menu" aria-label="Speed Tours">
            {speedToursLinks.map((subItem) => <Link key={subItem.href} href={subItem.href} role="menuitem" onClick={() => setTabletSpeedToursOpen(false)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase transition-colors ${pathname === "/speed-tours" && subItem.href === "/speed-tours" ? "bg-[var(--background-tertiary)] text-white" : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"}`}>{subItem.label}</Link>)}
          </div>
        )}
        {tabletMatchPrepOpen && (
          <div className="container mx-auto flex gap-1 overflow-x-auto border-t border-[var(--background-tertiary)] px-4 py-1.5 sm:px-6" role="menu" aria-label="Game Prep">
            {visibleMatchPrepLinks.map((subItem) => (
              <Link
                key={subItem.href}
                href={subItem.href}
                role="menuitem"
                onClick={() => setTabletMatchPrepOpen(false)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase transition-colors ${
                  pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
                    ? "bg-[var(--background-tertiary)] text-white"
                    : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                }`}
              >
                {subItem.label}
              </Link>
            ))}
          </div>
        )}
        {tabletPboStatsOpen && (
          <div className="container mx-auto flex gap-1 overflow-x-auto border-t border-[var(--background-tertiary)] px-4 py-1.5 sm:px-6" role="menu" aria-label="PBO Stats">
            {visiblePboStatsLinks.map((subItem) => (
              <Link
                key={subItem.href}
                href={subItem.href}
                role="menuitem"
                onClick={() => setTabletPboStatsOpen(false)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase transition-colors ${
                  pathname === subItem.href || (subItem.href !== "/leaderboards" && pathname.startsWith(`${subItem.href}/`))
                    ? "bg-[var(--background-tertiary)] text-white"
                    : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                }`}
              >
                {subItem.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Menu Dropdown - absolute to overlay content */}
      {mobileMenuOpen && (
        <>
          <button
            type="button"
            tabIndex={-1}
            className="compact-navigation-only fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] bg-black/40 backdrop-blur-[1px] md:top-[calc(7rem+env(safe-area-inset-top))]"
            onClick={() => {
              setMobileMenuOpen(false);
              requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
            }}
            aria-label="Close menu"
          />
          <div
            id="mobile-navigation"
            ref={mobileNavigationRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="compact-navigation-only absolute left-0 right-0 top-full z-10 max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-t border-[var(--background-tertiary)] bg-[var(--background-secondary)] shadow-xl md:max-h-[calc(100dvh-7rem-env(safe-area-inset-top))]"
          >
          <div className="container mx-auto space-y-1 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            {/* Persona Section */}
            <div className="pb-3 mb-2 border-b border-[var(--background-tertiary)]">
              {authUser ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-4">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--foreground)] truncate">{authUser.name}</div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-[var(--foreground-muted)] uppercase">
                          {authUser.type}
                        </span>
                        {authUser.isMod && (
                          <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-[var(--accent)]/20 text-[var(--accent)] uppercase">
                            MOD
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 px-4">
                    {authUser.type === "coach" && (
                      <Link
                        href={`/coaches/${authUser.id}`}
                        onClick={closeMobileMenuForNavigation}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--background-tertiary)] text-[var(--foreground-muted)] hover:text-white transition-colors"
                      >
                        My Page
                      </Link>
                    )}
                    {activeDivision && (
                      <Link
                        href={`/seasons/${activeDivision.seasonId}/divisions/${activeDivision.divisionId}`}
                        onClick={closeMobileMenuForNavigation}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--background-tertiary)] text-[var(--foreground-muted)] hover:text-white transition-colors"
                      >
                        My Division
                      </Link>
                    )}
                    {authUser.isMod && (
                      <Link
                        href="/admin"
                        onClick={closeMobileMenuForNavigation}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--background-tertiary)] text-[var(--foreground-muted)] hover:text-white transition-colors"
                      >
                        Admin
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--error)]/10 text-[var(--error)] hover:bg-[var(--error)]/20 transition-colors"
                    >
                      Log Out
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowAuthModal(true);
                  }}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-xs font-bold bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Log In / Sign Up
                </button>
              )}
            </div>

            {visibleNavItems.map((item) => {
              const isActive = item.href === "/matchup-prep"
              ? matchPrepActive
                : item.href === "/seasons"
                  ? seasonsActive
                : item.href === "/speed-tours"
                  ? pathname.startsWith("/speed-tours")
                : pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

            if (item.href === "/seasons") {
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileSeasonsOpen((open) => !open);
                        setMobileMatchPrepOpen(false);
                        setMobilePboStatsOpen(false);
                      }}
                      aria-haspopup="menu"
                      aria-label="Toggle Seasons menu"
                      aria-expanded={mobileSeasonsOpen}
                      className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-bold uppercase text-sm tracking-wide transition-all ${
                        isActive
                          ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                          : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {item.label}
                      <svg className={`h-4 w-4 transition-transform ${mobileSeasonsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    {mobileSeasonsOpen && (
                      <div className="ml-4 space-y-1 border-l-2 border-[var(--background-tertiary)] pl-3">
                        {seasonsLinks.map((subItem) => (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            onClick={closeMobileMenuForNavigation}
                            className={`block rounded-lg px-4 py-2 text-xs font-bold uppercase transition-colors ${
                              pathname === subItem.href || (subItem.href === "/seasons" && pathname.startsWith("/seasons/"))
                                ? "bg-[var(--background-tertiary)] text-white"
                                : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
            }

              if (item.href === "/speed-tours") {
                return (
                  <div key={item.href}>
                    <button type="button" onClick={() => { setMobileSpeedToursOpen((open) => !open); setMobileSeasonsOpen(false); setMobileMatchPrepOpen(false); setMobilePboStatsOpen(false); }} aria-haspopup="menu" aria-label="Toggle Speed Tours menu" aria-expanded={mobileSpeedToursOpen} className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-bold uppercase text-sm tracking-wide transition-all ${isActive ? "bg-[var(--background-tertiary)] text-[var(--foreground)]" : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"}`}>
                      {item.label}<svg className={`h-4 w-4 transition-transform ${mobileSpeedToursOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" /></svg>
                    </button>
                    {mobileSpeedToursOpen && <div className="ml-4 space-y-1 border-l-2 border-[var(--background-tertiary)] pl-3">{speedToursLinks.map((subItem) => <Link key={subItem.href} href={subItem.href} onClick={closeMobileMenuForNavigation} className={`block rounded-lg px-4 py-2 text-xs font-bold uppercase transition-colors ${pathname === "/speed-tours" && subItem.href === "/speed-tours" ? "bg-[var(--background-tertiary)] text-white" : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"}`}>{subItem.label}</Link>)}</div>}
                  </div>
                );
              }

              if (item.href === "/matchup-prep") {
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMatchPrepOpen((open) => !open);
                        setMobileSeasonsOpen(false);
                        setMobilePboStatsOpen(false);
                      }}
                      aria-haspopup="menu"
                      aria-label="Toggle Game Prep menu"
                      aria-expanded={mobileMatchPrepOpen}
                      className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-bold uppercase text-sm tracking-wide transition-all ${
                          isActive
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                            : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                        }`}
                    >
                      {item.label}
                      <svg className={`h-4 w-4 transition-transform ${mobileMatchPrepOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    {mobileMatchPrepOpen && (
                      <div className="ml-4 space-y-1 border-l-2 border-[var(--background-tertiary)] pl-3">
                        {visibleMatchPrepLinks.map((subItem) => (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            onClick={closeMobileMenuForNavigation}
                            className={`block rounded-lg px-4 py-2 text-xs font-bold uppercase transition-colors ${
                              pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
                                ? "bg-[var(--background-tertiary)] text-white"
                                : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              if (item.href === "/leaderboards") {
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobilePboStatsOpen((open) => !open);
                        setMobileSeasonsOpen(false);
                        setMobileMatchPrepOpen(false);
                      }}
                      aria-haspopup="menu"
                      aria-label="Toggle PBO Stats menu"
                      aria-expanded={mobilePboStatsOpen}
                      className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-bold uppercase text-sm tracking-wide transition-all ${
                          pboStatsActive
                            ? "bg-[var(--background-tertiary)] text-[var(--foreground)]"
                            : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-[var(--foreground)]"
                        }`}
                    >
                      {item.label}
                      <svg className={`h-4 w-4 transition-transform ${mobilePboStatsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    {mobilePboStatsOpen && (
                      <div className="ml-4 space-y-1 border-l-2 border-[var(--background-tertiary)] pl-3">
                        {visiblePboStatsLinks.map((subItem) => (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            onClick={closeMobileMenuForNavigation}
                            className={`block rounded-lg px-4 py-2 text-xs font-bold uppercase transition-colors ${
                              pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
                                ? "bg-[var(--background-tertiary)] text-white"
                                : "text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)] hover:text-white"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenuForNavigation}
                  className={`block py-3 px-4 rounded-lg font-bold uppercase text-sm tracking-wide transition-all ${
                    isActive
                      ? "text-[var(--foreground)] bg-[var(--background-tertiary)]"
                      : "text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

          </div>
          </div>
        </>
      )}

      {/* Auth Modal - portaled to body so it's not constrained by nav */}
      {showAuthModal && createPortal(
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />,
        document.body
      )}
    </nav>
  );
}

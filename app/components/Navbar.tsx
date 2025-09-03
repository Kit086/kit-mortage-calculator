import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

export default function Navbar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  const GITHUB_REPO_URL = "https://github.com/Kit086/kit-mortage-calculator";
  const THEMES = [
    "light",
    "dark",
    "cupcake",
    "bumblebee",
    "emerald",
    "corporate",
    "synthwave",
    "retro",
    "cyberpunk",
    "valentine",
    "halloween",
    "garden",
    "forest",
    "aqua",
    "lofi",
    "pastel",
    "fantasy",
    "wireframe",
    "black",
    "luxury",
    "dracula",
    "cmyk",
    "autumn",
    "business",
    "acid",
    "lemonade",
    "night",
    "coffee",
    "winter",
    "dim",
    "nord",
    "sunset",
    "caramellatte",
    "abyss",
    "silk"
  ] as const;

  const [theme, setTheme] = useState<string>("dark");

  useEffect(() => {
    try {
      const t = localStorage.getItem("theme") || "dark";
      setTheme(t);
      document.documentElement.setAttribute("data-theme", t);
    } catch { }
  }, []);

  const applyTheme = (t: string) => {
    setTheme(t);
    try {
      localStorage.setItem("theme", t);
    } catch { }
    document.documentElement.setAttribute("data-theme", t);
  };
  return (
    <div className="navbar bg-base-100 border-b">
      <div className="navbar-start">
        <Link to="/" className="btn btn-ghost text-lg font-bold">🏢 Kit 房贷计算器</Link>
      </div>
      <div className="navbar-center"></div>
      <div className="navbar-end">
        {/* Mobile: collapsed dropdown (moved to end) */}
        <div className="dropdown md:hidden mr-1">
          <div tabIndex={0} role="button" className="btn btn-ghost">
            {/* 菜单 */}
            <svg
              width="16"
              height="16"
              className="inline-block h-4 w-4 ml-2 opacity-70"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
            </svg>
          </div>
          <ul tabIndex={0} className="menu dropdown-content bg-base-300 rounded-box z-10 w-48 p-2 shadow">
            <li>
              <NavLink to="/input" className={({ isActive: a }) => a || isActive("/") ? "active" : ""}>输入参数</NavLink>
            </li>
            <li>
              <NavLink to="/compare" className={({ isActive: a }) => a ? "active" : ""}>方案对比</NavLink>
            </li>
            <li>
              <NavLink to="/manage" className={({ isActive: a }) => a ? "active" : ""}>方案管理</NavLink>
            </li>
          </ul>
        </div>

        {/* Desktop: horizontal buttons (moved to end) */}
        <ul className="menu menu-horizontal gap-1 hidden md:flex mr-1">
          <li>
            <NavLink to="/input" className={({ isActive: a }) => `btn btn-sm ${a || isActive("/") ? "btn-primary" : "btn-ghost"}`}>输入参数</NavLink>
          </li>
          <li>
            <NavLink to="/compare" className={({ isActive: a }) => `btn btn-sm ${a ? "btn-primary" : "btn-ghost"}`}>方案对比</NavLink>
          </li>
          <li>
            <NavLink to="/manage" className={({ isActive: a }) => `btn btn-sm ${a ? "btn-primary" : "btn-ghost"}`}>方案管理</NavLink>
          </li>
        </ul>
        {/* GitHub icon link (no text) */}
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open GitHub repository"
          className="mx-1 inline-flex items-center justify-center text-base-content/80 hover:text-primary transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.08 1.78 1.2 1.78 1.2 1.04 1.79 2.73 1.27 3.4.97.11-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.2-3.09-.12-.29-.52-1.45.11-3.02 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.49 3.2-1.18 3.2-1.18.63 1.57.23 2.73.11 3.02.75.81 1.2 1.84 1.2 3.09 0 4.41-2.69 5.38-5.25 5.66.42.36.79 1.08.79 2.18 0 1.57-.01 2.83-.01 3.22 0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
          </svg>
        </a>
        <div className="dropdown dropdown-bottom dropdown-left">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-sm m-1 whitespace-nowrap">
            <span>Theme</span>
            <svg
              width="16"
              height="16"
              className="inline-block h-4 w-4 ml-2 opacity-70"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M7 10l5 5 5-5H7z" />
            </svg>
          </div>
          <ul tabIndex={0} className="dropdown-content bg-base-300 rounded-box z-10 w-60 p-2 shadow-2xl max-h-[80vh] overflow-auto">
            <li className="px-2 py-2 text-sm opacity-70">Theme</li>
            {THEMES.map((t) => (
              <li key={t}>
                <button
                  onClick={() => applyTheme(t)}
                  className={`btn btn-sm btn-ghost justify-start w-full ${theme === t ? "btn-active" : ""}`}
                >
                  <span className="mr-2 inline-flex items-center justify-center">
                    <span className="w-3 h-3 rounded-full bg-primary mr-1"></span>
                    <span className="w-3 h-3 rounded-full bg-secondary mr-1"></span>
                    <span className="w-3 h-3 rounded-full bg-accent"></span>
                  </span>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

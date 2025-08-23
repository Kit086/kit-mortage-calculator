import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

export default function Navbar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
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

  const [theme, setTheme] = useState<string>("light");

  useEffect(() => {
    try {
      const t = localStorage.getItem("theme") || "light";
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
        <Link to="/" className="btn btn-ghost text-lg font-bold">房贷情景实验室</Link>
      </div>
      <div className="navbar-center">
        <ul className="menu menu-horizontal gap-1">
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
      </div>
      <div className="navbar-end">
        <div className="dropdown dropdown-bottom dropdown-left">
          <div tabIndex={0} role="button" className="btn m-1">
            <span className="hidden sm:inline">Theme</span>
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

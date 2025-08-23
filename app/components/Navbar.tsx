import React from "react";
import { Link, NavLink, useLocation } from "react-router";

export default function Navbar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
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
        {/* Theme toggle using daisyUI theme controller */}
        <label className="flex items-center gap-2 cursor-pointer">
          <span className="text-sm">主题</span>
          <input type="checkbox" className="toggle" onChange={(e) => {
            const theme = e.target.checked ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", theme);
          }} />
        </label>
      </div>
    </div>
  );
}

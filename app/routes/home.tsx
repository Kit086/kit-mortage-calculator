import type { Route } from "./+types/home";
import React from "react";
import { Link } from "react-router";
import InputPage from "./input";
import ComparePage from "./compare";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "房贷情景实验室" },
    { name: "description", content: "输入与结果的双栏视图（桌面），移动端请切换到输入或结果页面。" },
  ];
}

export default function Home() {
  return (
    <main className="container mx-auto p-4 space-y-6">
      {/* Mobile CTA */}
      <div className="md:hidden">
        <div className="hero bg-base-200 rounded-box p-6">
          <div className="hero-content text-center">
            <div className="max-w-md">
              <h1 className="text-2xl font-bold">房贷情景实验室</h1>
              <p className="py-2 text-sm opacity-80">在移动端请前往输入或结果页面进行操作。</p>
              <div className="join">
                <Link to="/input" className="btn btn-primary join-item">输入参数</Link>
                <Link to="/compare" className="btn join-item">方案对比</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop 2-col layout */}
      <div className="hidden md:grid grid-cols-2 gap-6">
        <section className="card bg-base-100 shadow">
          <div className="card-body p-4">
            <h2 className="card-title">输入参数</h2>
            <InputPage />
          </div>
        </section>
        <section className="card bg-base-100 shadow">
          <div className="card-body p-4">
            <h2 className="card-title">方案对比</h2>
            <ComparePage />
          </div>
        </section>
      </div>
    </main>
  );
}

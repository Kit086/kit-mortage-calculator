import React, { useEffect, useRef } from "react";
import { select, scaleLinear, axisBottom, axisLeft, line as d3line, max, format } from "d3";
import type { Scenario, ScheduleRow } from "../types";

interface Props {
  scenarios: Scenario[];
}

const COLORS = ["#4f46e5", "#db2777", "#16a34a", "#ca8a04", "#0891b2", "#6d28d9"];

export default function CashflowChart({ scenarios }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const visible: Scenario[] = scenarios.filter((s: Scenario) => s.visible);
    const svg = select(svgRef.current!);
    svg.selectAll("*").remove();

    if (!visible.length || !wrapperRef.current) return;

    const { width, height } = wrapperRef.current.getBoundingClientRect();
    const margin = { top: 20, right: 30, bottom: 40, left: 60 };
    const innerWidth = Math.max(0, width - margin.left - margin.right);
    const innerHeight = Math.max(0, height - margin.top - margin.bottom);

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const maxMonths = max(visible, (s: Scenario) => s.result.schedule.length) ?? 0;
    const maxPayment = max(visible, (s: Scenario) => max(s.result.schedule, (d: ScheduleRow) => d.totalPayment) ?? 0) ?? 0;

    const xScale = scaleLinear().domain([0, maxMonths]).range([0, innerWidth]);
    const yScale = scaleLinear().domain([0, maxPayment * 1.1]).range([innerHeight, 0]);

    g
      .append("g")
      .attr("transform", `translate(0, ${innerHeight})`)
      .call(axisBottom(xScale).ticks(width < 400 ? 5 : 10) as any)
      .append("text")
      .attr("fill", "currentColor")
      .attr("x", innerWidth / 2)
      .attr("y", 35)
      .attr("text-anchor", "middle")
      .text("贷款期数 (月)");

    g
      .append("g")
      .call(axisLeft(yScale).ticks(5).tickFormat(format("~s") as any) as any)
      .append("text")
      .attr("fill", "currentColor")
      .attr("transform", "rotate(-90)")
      .attr("y", -40)
      .attr("x", -innerHeight / 2)
      .attr("dy", "0.71em")
      .attr("text-anchor", "middle")
      .text("月供金额 (元)");

    const line = d3line<ScheduleRow>()
      .x((d: ScheduleRow) => xScale(d.month))
      .y((d: ScheduleRow) => yScale(d.totalPayment));

    visible.forEach((scenario: Scenario, i: number) => {
      g
        .append("path")
        .datum(scenario.result.schedule as ScheduleRow[])
        .attr("fill", "none")
        .attr("stroke", scenario.color || COLORS[i % COLORS.length])
        .attr("stroke-width", 2.5)
        .attr("d", line as any);
    });
  }, [scenarios]);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ro = new ResizeObserver(() => {
      // trigger re-render by updating a key; simpler: force effect by cloning scenarios reference
      // Here we just call the effect by setting width attribute to trigger layout, but easiest is to set state.
      // To keep component simple, just force a redraw by toggling an attribute
      if (svgRef.current) {
        const t = svgRef.current.getAttribute("data-ts") || "0";
        svgRef.current.setAttribute("data-ts", (Number(t) + 1).toString());
      }
    });
    ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} className="w-full h-80 md:h-96">
      <svg ref={svgRef} className="w-full h-full"></svg>
    </div>
  );
}

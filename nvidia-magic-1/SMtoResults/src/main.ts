import { runSmPage, must } from "../../src/sm-page";
import { ISSUE_CYCLES, L2_LATENCY, WRITEBACK_DURATION, arrivalOf, issuingWarp, staggered } from "../../src/sm-timing";
import type { Row, RowState, Segment } from "../../src/cycle-timeline";
import { WARP_COLORS } from "../../src/sm-scene";
import {
  COPY,
  DURATION,
  PHASES,
  PLANS,
  PLAYBACK,
  STAGE_BOUNDS,
  TENSOR_DURATION,
  TENSOR_INTERVAL,
  TENSOR_STAGES,
  TILE_BYTES,
  TOTAL_CYCLES,
  WARP_COUNT,
  WRITEBACK_START,
  stageAt,
} from "./timeline";
import { createWorld } from "./scene";

const warpHex = (warp: number) => `#${WARP_COLORS[warp].getHexString()}`;

/*
 * The Tensor row shows the pipeline's front door: each warp's MMA holds
 * stage 1 until the next one can enter, TENSOR_INTERVAL cycles later. After
 * the last one enters, the pipe drains.
 */
const tensorSegments: Segment[] = PLANS.map((plan, warp) => ({
  start: plan.execStart,
  end: warp < WARP_COUNT - 1 ? PLANS[warp + 1].execStart : plan.execStart + TENSOR_INTERVAL,
  kind: "compute",
  label: `W${warp}`,
  color: warpHex(warp),
}));
const lastPlan = PLANS[WARP_COUNT - 1];
tensorSegments.push({ start: lastPlan.execStart + TENSOR_INTERVAL, end: lastPlan.execEnd, kind: "wait", label: "draining" });

/* Cycle timeline: the scheduler and execution units on top, one row per warp below. */

const schedulerIssues: Segment[] = [];
const warpRows: Row[] = PLANS.map((plan, warp) => {
  const writeStart = staggered(WRITEBACK_START, warp);
  for (const start of [plan.load, plan.ready, plan.execEnd]) {
    schedulerIssues.push({ start, end: start + ISSUE_CYCLES, kind: "issue", color: warpHex(warp) });
  }
  return {
    name: `W${warp}`,
    color: warpHex(warp),
    segments: [
      { start: 0, end: COPY.landed, kind: "wait", label: "waiting on L2" },
      { start: plan.load, end: plan.load + ISSUE_CYCLES, kind: "issue" },
      { start: plan.load + ISSUE_CYCLES, end: plan.ready, kind: "wait", label: "shared memory" },
      { start: plan.ready, end: plan.execStart, kind: "issue" },
      ...Array.from({ length: TENSOR_STAGES }, (_, stage): Segment => ({
        start: plan.execStart + STAGE_BOUNDS[stage],
        end: plan.execStart + STAGE_BOUNDS[stage + 1],
        kind: "compute",
        label: `S${stage + 1}`,
      })),
      { start: plan.execEnd, end: plan.done, kind: "issue" },
      { start: plan.done, end: writeStart, kind: "hold", label: "C in registers" },
      { start: writeStart, end: writeStart + WRITEBACK_DURATION, kind: "store", label: "C" },
    ],
  };
});

function warpStates(cycle: number): RowState[] {
  const selected = issuingWarp(cycle, PLANS, WRITEBACK_START);
  return PLANS.map((plan, warp) => {
    const writeStart = staggered(WRITEBACK_START, warp);
    let text: string;
    if (cycle < COPY.landed) text = "waiting on L2";
    else if (cycle >= writeStart + WRITEBACK_DURATION) text = "C stored";
    else if (cycle >= writeStart) text = "writing C";
    else if (cycle < plan.load) text = "ready";
    else if (cycle < plan.load + ISSUE_CYCLES) text = "issue ldmatrix";
    else if (cycle < plan.ready) text = `wait · ${Math.ceil(plan.ready - cycle)} cyc`;
    else if (cycle < plan.execStart) text = "issue mma.sync";
    else if (cycle < plan.execEnd) text = `Tensor S${stageAt(plan, cycle)!.stage + 1} · ${Math.ceil(plan.execEnd - cycle)} cyc`;
    else if (cycle < plan.done) text = "C → registers";
    else text = "C in registers";
    return { text, active: warp === selected };
  });
}

function hardwareStates(cycle: number): RowState[] {
  const selected = issuingWarp(cycle, PLANS, WRITEBACK_START);
  const inTensor = PLANS.filter((plan) => stageAt(plan, cycle)).length;
  const copy = cycle <= 0 ? "idle" : cycle < L2_LATENCY ? "L2 latency" : cycle < COPY.landed ? "copying A, B" : "done";
  return [
    { text: copy, active: cycle >= L2_LATENCY && cycle < COPY.landed },
    { text: selected >= 0 ? `→ W${selected}` : "idle", active: selected >= 0 },
    { text: inTensor ? `${inTensor} of ${TENSOR_STAGES} stages busy` : "idle", active: inTensor > 0 },
    { text: "idle" },
  ];
}

must<HTMLElement>("#tensor-interval").textContent = `every ${TENSOR_INTERVAL} cycles`;
must<HTMLElement>("#math-per-load").textContent = `${TENSOR_DURATION} cycles`;

runSmPage({
  ...createWorld(),
  phases: PHASES,
  playback: PLAYBACK,
  duration: DURATION,
  totalCycles: TOTAL_CYCLES,
  timeline: {
    ticks: [0, L2_LATENCY, 300, 350, 400, 450, 500, TOTAL_CYCLES],
    squeeze: [[L2_LATENCY, 0.16]],
    hardware: [
      {
        name: "TMA",
        color: "#f2a24a",
        segments: [
          { start: 0, end: L2_LATENCY, kind: "latency", label: `L2 latency · ~${L2_LATENCY} cycles` },
          { start: L2_LATENCY, end: arrivalOf(TILE_BYTES), kind: "x", label: "A" },
          { start: arrivalOf(TILE_BYTES), end: COPY.landed, kind: "w", label: "B" },
        ],
      },
      { name: "Sched", color: "#c8f06a", segments: schedulerIssues },
      { name: "Tensor", color: "#c8f06a", segments: tensorSegments },
      { name: "FP32", color: "#6d7a8c", segments: [], empty: "idle · the MMA runs on the Tensor Core" },
    ],
    warps: warpRows,
  },
  rowStates: (cycle) => [...hardwareStates(cycle), ...warpStates(cycle)],
});

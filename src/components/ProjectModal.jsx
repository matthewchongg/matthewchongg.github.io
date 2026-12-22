import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloseIcon, ArrowUpRightIcon } from './Icons';
import { ExtendedRoboticArmClaw } from './ProjectCard';

/**
 * Articulated 2-Link IK Robotic Arm + Conveyor Belt Looping Animation
 * Uses real analytical inverse kinematics so the gantry, shoulder, elbow, wrist,
 * claw jaws, and transported cube stay 100% physically connected at every frame.
 */
export function RoboticArmConveyorAnimation() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let rafId;
    const CYCLE_MS = 4200;
    const start = performance.now();
    const tick = (now) => {
      setPhase(((now - start) % CYCLE_MS) / CYCLE_MS);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const smoothstep = (edge0, edge1, x) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  // Key scene anchors (viewBox 460 x 220)
  const PICK_X = 110;
  const PICK_CUBE_Y = 131; // Hopper top is y=140, cube half-height = 9
  const DROP_X = 224;
  const BELT_CUBE_Y = 133; // Conveyor top is y=142, cube half-height = 9
  const CLAW_OFFSET_Y = 15; // Wrist center to cube center when gripped

  // Compute wrist target (wx, wy), jaw aperture (0 = clamped, 1 = open), and cube state
  let wx = PICK_X;
  let wy = 86;
  let jawOpen = 1;
  let carriedCube = false;
  let beltCubeX = DROP_X;
  let beltCubeOpacity = 0;
  let hopperCubeOpacity = 1;
  let hopperCubeScale = 1;

  if (phase < 0.18) {
    // 1. Descend to feeder hopper
    const t = smoothstep(0.0, 0.18, phase);
    wx = PICK_X;
    wy = lerp(82, PICK_CUBE_Y - CLAW_OFFSET_Y, t);
    jawOpen = 1;
  } else if (phase < 0.26) {
    // 2. Clamp jaws onto cube
    const t = smoothstep(0.18, 0.26, phase);
    wx = PICK_X;
    wy = PICK_CUBE_Y - CLAW_OFFSET_Y;
    jawOpen = lerp(1, 0, t);
    carriedCube = t > 0.5;
    hopperCubeOpacity = t > 0.5 ? 0 : 1;
  } else if (phase < 0.56) {
    // 3. Lift and carry cube in a smooth arc over to the conveyor
    const t = smoothstep(0.26, 0.56, phase);
    wx = lerp(PICK_X, DROP_X, t);
    const arcLift = Math.sin(t * Math.PI) * 44;
    wy = lerp(PICK_CUBE_Y - CLAW_OFFSET_Y, 84, t) - arcLift * 0.45;
    jawOpen = 0;
    carriedCube = true;
    hopperCubeOpacity = 0;
  } else if (phase < 0.68) {
    // 4. Lower cube gently onto conveyor belt
    const t = smoothstep(0.56, 0.68, phase);
    wx = DROP_X;
    wy = lerp(84, BELT_CUBE_Y - CLAW_OFFSET_Y, t);
    jawOpen = 0;
    carriedCube = true;
    hopperCubeOpacity = 0;
  } else if (phase < 0.76) {
    // 5. Release jaws onto moving belt
    const t = smoothstep(0.68, 0.76, phase);
    wx = DROP_X;
    wy = lerp(BELT_CUBE_Y - CLAW_OFFSET_Y, 96, t);
    jawOpen = lerp(0, 1, t);
    carriedCube = false;
    hopperCubeOpacity = 0;
    beltCubeOpacity = 1;
    beltCubeX = lerp(DROP_X, DROP_X + 24, t);
  } else {
    // 6. Arm returns to hopper while cube rides conveyor off right side & new cube spawns
    const t = smoothstep(0.76, 1.0, phase);
    wx = lerp(DROP_X, PICK_X, t);
    wy = lerp(96, 82, t) - Math.sin(t * Math.PI) * 14;
    jawOpen = 1;
    carriedCube = false;

    // Conveyor cube travels steadily to the right and fades cleanly off the end
    const beltT = (phase - 0.76) / 0.24;
    beltCubeX = lerp(DROP_X + 24, 392, beltT);
    beltCubeOpacity = beltT > 0.8 ? lerp(1, 0, (beltT - 0.8) / 0.2) : 1;

    // Next cube smoothly rises in the feeder hopper
    const spawnT = smoothstep(0.8, 0.94, phase);
    hopperCubeOpacity = spawnT;
    hopperCubeScale = lerp(0.65, 1, spawnT);
  }

  // Sliding ceiling carriage tracks wrist smoothly along the rail
  const shoulderX = lerp(142, 206, (wx - PICK_X) / (DROP_X - PICK_X));
  const shoulderY = 28;

  // Analytical 2-link Inverse Kinematics (elbow bends cleanly outward/right-upward)
  const L1 = 68;
  const L2 = 64;
  const dx = wx - shoulderX;
  const dy = wy - shoulderY;
  const rawDist = Math.hypot(dx, dy);
  const dist = Math.max(12, Math.min(L1 + L2 - 2, rawDist));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
  const angleOffset = Math.acos(cosA);
  // Keep elbow bent cleanly to the right/above the workspace
  const elbowAngle = baseAngle - angleOffset;
  const elbowX = shoulderX + Math.cos(elbowAngle) * L1;
  const elbowY = shoulderY + Math.sin(elbowAngle) * L1;

  // Conveyor belt & roller animation synced to phase
  const beltOffset = -(phase * 192) % 12;
  const rollerDeg = phase * 720;
  const jawSpread = lerp(5.5, 11.5, jawOpen);

  return (
    <div className="relative w-full max-w-md h-56 flex items-center justify-center select-none overflow-hidden rounded-xl bg-[#09090c] border border-white/10 shadow-inner">
      {/* Background Subgrid Pattern */}
      <div className="absolute inset-0 hardware-subgrid-bg opacity-30 pointer-events-none" />

      {/* SVG Animation Stage */}
      <svg
        viewBox="0 0 460 220"
        className="w-full h-full filter drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)]"
      >
        <defs>
          <linearGradient id="conveyorMetal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#18181b" />
            <stop offset="50%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#18181b" />
          </linearGradient>
          <linearGradient id="armMetal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f4f4f5" />
            <stop offset="55%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#52525b" />
          </linearGradient>
          <linearGradient id="cubeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        {/* 1. Floor Platform & Safety Rail */}
        <line x1="20" y1="185" x2="440" y2="185" stroke="#27272a" strokeWidth="2" />
        <line x1="20" y1="187" x2="440" y2="187" stroke="#3f3f46" strokeWidth="1" strokeDasharray="6,6" />

        {/* 2. Feeder Hopper / Pickup Station on Left */}
        <g id="feeder-station">
          <rect x="80" y="140" width="60" height="45" rx="3" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
          <line x1="90" y1="148" x2="130" y2="148" stroke="#52525b" strokeWidth="2" />
          <circle cx="110" cy="164" r="3" fill="#22d3ee" />
          {/* Waiting Hopper Cube */}
          {hopperCubeOpacity > 0.01 && (
            <g
              transform={`translate(${PICK_X}, ${PICK_CUBE_Y}) scale(${hopperCubeScale})`}
              opacity={hopperCubeOpacity}
            >
              <rect
                x="-9"
                y="-9"
                width="18"
                height="18"
                rx="3"
                fill="url(#cubeGlow)"
                stroke="#7dd3fc"
                strokeWidth="1.2"
              />
            </g>
          )}
        </g>

        {/* 3. Moving Conveyor Belt Assembly on Right */}
        <g id="conveyor-assembly" transform="translate(190, 142)">
          {/* Support Legs */}
          <rect x="20" y="24" width="8" height="20" fill="#27272a" stroke="#3f3f46" strokeWidth="1" />
          <rect x="180" y="24" width="8" height="20" fill="#27272a" stroke="#3f3f46" strokeWidth="1" />

          {/* Conveyor Bed Body */}
          <rect x="0" y="2" width="210" height="22" rx="11" fill="url(#conveyorMetal)" stroke="#52525b" strokeWidth="1.5" />

          {/* Rotating Roller Gears */}
          {[12, 60, 110, 160, 198].map((rx, idx) => (
            <g key={idx} transform={`translate(${rx}, 13) rotate(${rollerDeg})`}>
              <circle cx="0" cy="0" r="8" fill="#18181b" stroke="#71717a" strokeWidth="1" />
              <line x1="-5.5" y1="0" x2="5.5" y2="0" stroke="#a1a1aa" strokeWidth="1" />
              <line x1="0" y1="-5.5" x2="0" y2="5.5" stroke="#a1a1aa" strokeWidth="1" />
            </g>
          ))}

          {/* Moving Track Slat Dotted Line */}
          <line
            x1="12"
            y1="3"
            x2="198"
            y2="3"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6,6"
            strokeDashoffset={beltOffset}
          />
        </g>

        {/* 4. Cube Riding the Conveyor Belt */}
        {beltCubeOpacity > 0.01 && (
          <g transform={`translate(${beltCubeX}, ${BELT_CUBE_Y})`} opacity={beltCubeOpacity}>
            <rect
              x="-9"
              y="-9"
              width="18"
              height="18"
              rx="3"
              fill="url(#cubeGlow)"
              stroke="#7dd3fc"
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* 5. Overhead Gantry Rail & Sliding Carriage */}
        <g id="gantry-base">
          <rect x="96" y="10" width="228" height="8" rx="2" fill="#27272a" stroke="#52525b" strokeWidth="1" />
          <rect
            x={shoulderX - 20}
            y="18"
            width="40"
            height="12"
            rx="3"
            fill="#18181b"
            stroke="#71717a"
            strokeWidth="1.5"
          />
          <circle cx={shoulderX} cy="24" r="3" fill="#22d3ee" />
        </g>

        {/* 6. Articulated 2-Link IK Robotic Arm (Physically Connected Shoulder -> Elbow -> Wrist) */}
        {/* Upper Arm Link */}
        <line
          x1={shoulderX}
          y1={shoulderY}
          x2={elbowX}
          y2={elbowY}
          stroke="url(#armMetal)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Forearm Link */}
        <line
          x1={elbowX}
          y1={elbowY}
          x2={wx}
          y2={wy}
          stroke="url(#armMetal)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Shoulder & Elbow Joint Drums */}
        <circle cx={shoulderX} cy={shoulderY} r="5.5" fill="#18181b" stroke="#d4d4d8" strokeWidth="1.6" />
        <circle cx={elbowX} cy={elbowY} r="5" fill="#18181b" stroke="#d4d4d8" strokeWidth="1.6" />
        <circle cx={elbowX} cy={elbowY} r="1.8" fill="#38bdf8" />

        {/* 7. End-Effector Wrist, Articulated Claw Jaws & Carried Cube */}
        <g transform={`translate(${wx}, ${wy})`}>
          {/* Carried Cube Locked Cleanly Inside the Claw Pocket */}
          {carriedCube && (
            <rect
              x="-9"
              y={CLAW_OFFSET_Y - 9}
              width="18"
              height="18"
              rx="3"
              fill="url(#cubeGlow)"
              stroke="#7dd3fc"
              strokeWidth="1.2"
            />
          )}

          {/* Wrist Crossbar & Collar */}
          <rect x="-11" y="-2" width="22" height="5" rx="2" fill="#27272a" stroke="#71717a" strokeWidth="1" />
          <circle cx="0" cy="0" r="4.2" fill="#18181b" stroke="#38bdf8" strokeWidth="1.5" />

          {/* Left Mechanical Finger */}
          <path
            d={`M ${-jawSpread} 3 L ${-jawSpread - 4} 13 L ${-jawSpread - 1} 21 L ${-jawSpread + 2.5} 19.5 L ${-jawSpread} 12.5 Z`}
            fill="#f4f4f5"
            stroke="#52525b"
            strokeWidth="0.9"
          />
          {/* Right Mechanical Finger */}
          <path
            d={`M ${jawSpread} 3 L ${jawSpread + 4} 13 L ${jawSpread + 1} 21 L ${jawSpread - 2.5} 19.5 L ${jawSpread} 12.5 Z`}
            fill="#f4f4f5"
            stroke="#52525b"
            strokeWidth="0.9"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * LoopDay AI Email -> Gemini Parser -> Google Calendar Sync Animation
 */
export function LoopDayPipelineAnimation() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let rafId;
    const CYCLE_MS = 4000;
    const start = performance.now();
    const tick = (now) => {
      setPhase(((now - start) % CYCLE_MS) / CYCLE_MS);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  // Stage 1 (0.00 - 0.34): Mail packet glides from Gmail (90) to Gemini Parser (230)
  const mailT = smoothstep(0.04, 0.34, phase);
  const mailX = lerp(102, 214, mailT);
  const mailOpacity =
    phase < 0.04 ? 0 : phase < 0.32 ? 1 : phase < 0.38 ? lerp(1, 0, (phase - 0.32) / 0.06) : 0;

  // Stage 2 (0.34 - 0.58): Gemini parser scans and pulses
  const parseActive = phase >= 0.32 && phase <= 0.6;
  const parsePulse = parseActive ? Math.sin(((phase - 0.32) / 0.28) * Math.PI) : 0;

  // Stage 3 (0.56 - 0.84): Structured event token glides from Gemini (230) to Calendar (370)
  const tokenT = smoothstep(0.56, 0.82, phase);
  const tokenX = lerp(246, 354, tokenT);
  const tokenOpacity =
    phase < 0.56 ? 0 : phase < 0.8 ? 1 : phase < 0.86 ? lerp(1, 0, (phase - 0.8) / 0.06) : 0;

  // Stage 4 (0.80 - 0.98): Calendar cell highlights with synced check
  const calSynced = phase >= 0.8 && phase <= 0.97;
  const dashOffset = -(phase * 120) % 12;

  return (
    <div className="rounded-xl bg-[#09090c] border border-white/10 overflow-hidden shadow-inner">
      <div className="relative w-full h-44 flex items-center justify-center select-none overflow-hidden">
        <div className="absolute inset-0 hardware-subgrid-bg opacity-30 pointer-events-none" />
        <svg viewBox="0 0 460 170" className="w-full h-full">
          <defs>
            <linearGradient id="ldCyan" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Connecting Data Rails */}
          <line
            x1="118"
            y1="84"
            x2="196"
            y2="84"
            stroke="#3f3f46"
            strokeWidth="2"
            strokeDasharray="4,5"
            strokeDashoffset={dashOffset}
          />
          <line
            x1="264"
            y1="84"
            x2="342"
            y2="84"
            stroke="#38bdf8"
            strokeOpacity={phase >= 0.55 ? 0.85 : 0.3}
            strokeWidth="2"
            strokeDasharray="4,5"
            strokeDashoffset={dashOffset}
          />

          {/* Node 1: Gmail Inbox */}
          <g transform="translate(82, 84)">
            <rect x="-36" y="-32" width="72" height="64" rx="10" fill="#141418" stroke="#52525b" strokeWidth="1.4" />
            <rect x="-20" y="-13" width="40" height="26" rx="3" fill="#18181b" stroke="#e4e4e7" strokeWidth="1.4" />
            <path d="M-20 -11 L0 4 L20 -11" fill="none" stroke="#e4e4e7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <text x="0" y="48" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="monospace">
              GMAIL INBOX
            </text>
          </g>

          {/* Traveling Email Packet */}
          {mailOpacity > 0.01 && (
            <g transform={`translate(${mailX}, 84)`} opacity={mailOpacity}>
              <rect x="-15" y="-10" width="30" height="20" rx="4" fill="#18181b" stroke="#f4f4f5" strokeWidth="1.2" />
              <path d="M-13 -8 L0 2 L13 -8" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            </g>
          )}

          {/* Node 2: Gemini AI Parser Core */}
          <g transform="translate(230, 84)">
            <circle
              cx="0"
              cy="0"
              r={36 + parsePulse * 8}
              fill="none"
              stroke="#38bdf8"
              strokeOpacity={0.18 + parsePulse * 0.45}
              strokeWidth="1.2"
            />
            <rect
              x="-34"
              y="-34"
              width="68"
              height="68"
              rx="14"
              fill="#111116"
              stroke={parseActive ? '#38bdf8' : '#52525b'}
              strokeWidth="1.6"
            />
            {/* 4-point Gemini Star */}
            <path
              d="M0 -18 Q2 -2 18 0 Q2 2 0 18 Q-2 2 -18 0 Q-2 -2 0 -18 Z"
              fill={parseActive ? 'url(#ldCyan)' : '#e4e4e7'}
              transform={`scale(${0.92 + parsePulse * 0.16})`}
            />
            <text x="0" y="48" textAnchor="middle" fill={parseActive ? '#7dd3fc' : '#a1a1aa'} fontSize="9" fontFamily="monospace">
              GEMINI PARSER
            </text>
          </g>

          {/* Traveling Structured Deadline Token */}
          {tokenOpacity > 0.01 && (
            <g transform={`translate(${tokenX}, 84)`} opacity={tokenOpacity}>
              <rect x="-20" y="-11" width="40" height="22" rx="5" fill="#082f49" stroke="#38bdf8" strokeWidth="1.3" />
              <text x="0" y="3" textAnchor="middle" fill="#e0f2fe" fontSize="8" fontFamily="monospace" fontWeight="600">
                DUE 23:59
              </text>
            </g>
          )}

          {/* Node 3: Google Calendar */}
          <g transform="translate(378, 84)">
            <rect
              x="-36"
              y="-32"
              width="72"
              height="64"
              rx="10"
              fill="#141418"
              stroke={calSynced ? '#34d399' : '#52525b'}
              strokeWidth="1.5"
            />
            <rect x="-36" y="-32" width="72" height="16" rx="10" fill="#1f1f26" />
            <rect x="-36" y="-22" width="72" height="6" fill="#1f1f26" />
            {/* Mini Calendar Grid */}
            {[-22, -7, 8].map((gx, ci) =>
              [-8, 6].map((gy, ri) => {
                const isTarget = ci === 2 && ri === 1;
                return (
                  <rect
                    key={`${ci}-${ri}`}
                    x={gx}
                    y={gy}
                    width="12"
                    height="10"
                    rx="2"
                    fill={isTarget && calSynced ? '#10b981' : '#27272a'}
                    stroke={isTarget && calSynced ? '#6ee7b7' : '#3f3f46'}
                    strokeWidth="0.9"
                  />
                );
              })
            )}
            {calSynced && (
              <g transform="translate(22, -24)">
                <circle cx="0" cy="0" r="8" fill="#10b981" />
                <path d="M-3.5 0 L-1 2.8 L4 -2.8" fill="none" stroke="#052e16" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            <text x="0" y="48" textAnchor="middle" fill={calSynced ? '#6ee7b7' : '#a1a1aa'} fontSize="9" fontFamily="monospace">
              {calSynced ? 'SYNCED ✓' : 'CALENDAR'}
            </text>
          </g>
        </svg>
      </div>
      <div className="px-4 py-2.5 bg-white/[0.02] border-t border-white/10 flex items-center justify-between gap-3">
        <p className="text-[11px] text-zinc-400 leading-snug">
          <span className="text-zinc-200 font-medium">Auto-Sync Pipeline:</span> Scans university Gmail threads via Gemini AI and writes deduplicated deadlines directly into Google Calendar.
        </p>
        <span className="font-mono text-[10px] text-cyan-400 shrink-0 hidden sm:inline">1-HR LOOP</span>
      </div>
    </div>
  );
}

/**
 * Friendly-Feud Live Flip-Board & Millisecond Buzzer Lockout Animation
 */
export function FriendlyFeudBoardAnimation() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let rafId;
    const CYCLE_MS = 4800;
    const start = performance.now();
    const tick = (now) => {
      setPhase(((now - start) % CYCLE_MS) / CYCLE_MS);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const tiles = [
    { idx: '01', label: 'ROBOTICS', pts: 48, revealAt: 0.14 },
    { idx: '02', label: 'PYTHON', pts: 27, revealAt: 0.34 },
    { idx: '03', label: 'CIRCUITS', pts: 15, revealAt: 0.54 },
    { idx: '04', label: 'AI MODELS', pts: 10, revealAt: 0.72 },
  ];

  const isResetting = phase > 0.92;
  const revealedCount = isResetting
    ? 0
    : tiles.filter((t) => phase >= t.revealAt).length;
  const score = isResetting
    ? 0
    : tiles.reduce((sum, t) => (phase >= t.revealAt ? sum + t.pts : sum), 0);

  // Alternate active buzzer between Team A and Team B before reveals
  const teamABuzz = (phase >= 0.05 && phase < 0.28) || (phase >= 0.46 && phase < 0.66);
  const teamBBuzz = (phase >= 0.28 && phase < 0.46) || (phase >= 0.66 && phase < 0.88);

  return (
    <div className="rounded-xl bg-[#09090c] border border-white/10 overflow-hidden shadow-inner">
      <div className="relative w-full h-44 flex items-center justify-center select-none overflow-hidden">
        <div className="absolute inset-0 hardware-subgrid-bg opacity-30 pointer-events-none" />
        <svg viewBox="0 0 460 175" className="w-full h-full">
          {/* Score Header Pill */}
          <rect x="176" y="10" width="108" height="24" rx="12" fill="#141418" stroke="#52525b" strokeWidth="1.2" />
          <text x="210" y="25.5" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="monospace">
            SCORE
          </text>
          <text x="252" y="26" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="monospace" fontWeight="700">
            {String(score).padStart(3, '0')}
          </text>

          {/* 2x2 Split-Flap Survey Board */}
          {tiles.map((tile, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = col === 0 ? 52 : 242;
            const y = row === 0 ? 44 : 84;
            const revealed = !isResetting && phase >= tile.revealAt;
            const justFlipped = revealed && phase - tile.revealAt < 0.08;

            return (
              <g key={tile.idx} transform={`translate(${x}, ${y})`}>
                <rect
                  x="0"
                  y="0"
                  width="166"
                  height="32"
                  rx="6"
                  fill={revealed ? '#18181f' : '#101014'}
                  stroke={justFlipped ? '#38bdf8' : revealed ? '#a1a1aa' : '#27272a'}
                  strokeWidth={justFlipped ? '1.8' : '1.2'}
                />
                {revealed ? (
                  <>
                    <text x="12" y="20" fill="#71717a" fontSize="9" fontFamily="monospace">
                      {tile.idx}
                    </text>
                    <text x="32" y="20" fill="#ffffff" fontSize="10" fontFamily="monospace" fontWeight="600">
                      {tile.label}
                    </text>
                    <rect x="132" y="5" width="28" height="22" rx="4" fill="#27272a" />
                    <text x="146" y="20" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="700">
                      {tile.pts}
                    </text>
                  </>
                ) : (
                  <g>
                    <rect x="68" y="8" width="30" height="16" rx="8" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
                    <text x="83" y="19.5" textAnchor="middle" fill="#71717a" fontSize="9" fontFamily="monospace">
                      {tile.idx}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Bottom Buzzer Lockout Bar */}
          <g transform="translate(52, 130)">
            {/* Team A Buzzer */}
            <rect
              x="0"
              y="0"
              width="126"
              height="30"
              rx="8"
              fill={teamABuzz ? '#082f49' : '#121216'}
              stroke={teamABuzz ? '#38bdf8' : '#27272a'}
              strokeWidth="1.3"
            />
            <circle cx="18" cy="15" r="5" fill={teamABuzz ? '#38bdf8' : '#3f3f46'} />
            <text x="32" y="18.5" fill={teamABuzz ? '#ffffff' : '#71717a'} fontSize="9.5" fontFamily="monospace" fontWeight="600">
              TEAM A {teamABuzz ? 'LOCKED' : 'WAIT'}
            </text>

            {/* Center Arbitration Indicator */}
            <text x="178" y="18.5" textAnchor="middle" fill="#71717a" fontSize="9" fontFamily="monospace">
              {revealedCount}/4 · ±2.4ms
            </text>

            {/* Team B Buzzer */}
            <rect
              x="230"
              y="0"
              width="126"
              height="30"
              rx="8"
              fill={teamBBuzz ? '#082f49' : '#121216'}
              stroke={teamBBuzz ? '#38bdf8' : '#27272a'}
              strokeWidth="1.3"
            />
            <circle cx="248" cy="15" r="5" fill={teamBBuzz ? '#38bdf8' : '#3f3f46'} />
            <text x="262" y="18.5" fill={teamBBuzz ? '#ffffff' : '#71717a'} fontSize="9.5" fontFamily="monospace" fontWeight="600">
              TEAM B {teamBBuzz ? 'LOCKED' : 'WAIT'}
            </text>
          </g>
        </svg>
      </div>
      <div className="px-4 py-2.5 bg-white/[0.02] border-t border-white/10 flex items-center justify-between gap-3">
        <p className="text-[11px] text-zinc-400 leading-snug">
          <span className="text-zinc-200 font-medium">Broadcast State Loop:</span> Synchronizes millisecond buzzer lockout arbitration with split-flap survey board reveals and live host scoring.
        </p>
        <span className="font-mono text-[10px] text-cyan-400 shrink-0 hidden sm:inline">60 FPS</span>
      </div>
    </div>
  );
}

export default function ProjectModal({ selectedProject, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (selectedProject) {
      window.addEventListener('keydown', handleKeyDown);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [selectedProject, onClose]);

  return (
    <AnimatePresence>
      {selectedProject && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
        >
          {/* Modal + Extended Robotic Forearm Assembly */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl sm:mt-14 rounded-2xl bg-[#0c0c0f] border border-white/30 shadow-[0_35px_100px_-15px_rgba(0,0,0,0.95),0_0_40px_rgba(255,255,255,0.1)] text-white"
          >
            {/* Extended Robotic Forearm + Clamped Claw Holding the Top Rim of the Modal (Desktop/Tablet) */}
            <motion.div
              initial={{ y: -120, opacity: 0 }}
              animate={{ y: -62, opacity: 1 }}
              exit={{ y: -120, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="hidden sm:flex absolute top-0 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex-col items-center"
            >
              <ExtendedRoboticArmClaw isExtended={true} isClamped={true} />
            </motion.div>

            {/* Top Clean Header Bar */}
            <div className="px-4 sm:px-8 py-3.5 sm:py-4 bg-white/[0.03] border-b border-white/10 rounded-t-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
                <span id="project-modal-title" className="font-semibold text-white truncate">
                  {selectedProject.title}
                </span>
                <span className="text-zinc-500 hidden sm:inline shrink-0">//</span>
                <span className="text-zinc-400 hidden sm:inline truncate">
                  {selectedProject.subtitle}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project modal"
                className="shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white hover:text-black border border-white/15 text-xs font-medium transition-colors"
              >
                <span className="sm:hidden">Close</span>
                <span className="hidden sm:inline">Close [ESC]</span>
                <CloseIcon className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-6 max-h-[76vh] overflow-y-auto">
              {selectedProject.isTemplate ? (
                /* Work in Progress Pure Looping Conveyor Animation */
                <div className="py-6 flex flex-col items-center justify-center space-y-6">
                  <RoboticArmConveyorAnimation />

                  <div className="flex flex-col items-center gap-2 pt-2">
                    <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 font-mono text-xs shadow-[0_0_20px_rgba(34,211,238,0.15)]">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="tracking-wider uppercase font-semibold">Work in Progress</span>
                    </div>
                    <p className="text-zinc-400 text-xs sm:text-sm text-center max-w-sm mt-1 leading-relaxed">
                      This project is currently under active development in the laboratory. Full specifications, live demos, and documentation will be published upon release.
                    </p>
                  </div>
                </div>
              ) : (
                /* Standard Real Project Details (LoopDay / Friendly-Feud) */
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                        {selectedProject.title}
                      </h2>
                      <p className="text-sm text-zinc-400 mt-1">
                        {selectedProject.subtitle}
                      </p>
                    </div>

                    <span className="self-start sm:self-center text-xs px-3 py-1 rounded-full border border-white/40 bg-white/15 text-white font-medium">
                      {selectedProject.status}
                    </span>
                  </div>

                  {/* Interactive Project System Animation Square + Description */}
                  {selectedProject.id === 'loopday' && <LoopDayPipelineAnimation />}
                  {selectedProject.id === 'friendly-feud' && <FriendlyFeudBoardAnimation />}

                  {/* Metrics Strip */}
                  {selectedProject.metrics && selectedProject.metrics.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                      {selectedProject.metrics.map((metric) => (
                        <div
                          key={metric.label}
                          className="p-3 sm:p-3.5 rounded-xl bg-charcoal-900/90 border border-white/10"
                        >
                          <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                            {metric.label}
                          </div>
                          <div className="font-mono text-sm sm:text-lg font-semibold text-white mt-0.5">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* System Overview */}
                  <div className="space-y-2">
                    <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                      System Overview &amp; Architecture
                    </h4>
                    <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                      {selectedProject.fullDescription}
                    </p>
                  </div>

                  {/* Highlights */}
                  {selectedProject.highlights && selectedProject.highlights.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                        Key Engineering Highlights
                      </h4>
                      <ul className="space-y-2">
                        {selectedProject.highlights.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-zinc-300"
                          >
                            <span className="font-mono text-xs text-white mt-0.5">
                              [0{idx + 1}]
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Stack */}
                  {selectedProject.techStack && selectedProject.techStack.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-400">
                        Tech Stack
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="text-xs px-3 py-1 rounded-md bg-white/[0.06] border border-white/15 text-zinc-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-end gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedProject.githubUrl &&
                        selectedProject.githubUrl !== selectedProject.repoUrl && (
                          <a
                            href={selectedProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-sm transition-all"
                          >
                            <span>GitHub Repo</span>
                            <ArrowUpRightIcon className="w-4 h-4" />
                          </a>
                        )}
                      {selectedProject.repoUrl && (
                        <a
                          href={selectedProject.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black font-medium text-sm hover:bg-zinc-200 transition-all shadow-[0_0_25px_rgba(255,255,255,0.25)]"
                        >
                          <span>Learn More</span>
                          <ArrowUpRightIcon className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

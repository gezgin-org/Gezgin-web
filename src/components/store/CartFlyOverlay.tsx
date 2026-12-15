"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";

/* Luxury GEZGIN Gift Box geometry (px) — synced with viewBox 0 0 104 110 */
const BOX_W = 104;
const BOX_H = 110;
const ITEM = 34; // mini bottle entering the box
const ITEM_LEFT = 35; // centered inside box (104 / 2 - 34 / 2)
const ITEM_TOP = 30; // drops into the open box top (rim at y = 44)

/* Timeline (ms) */
const TOTAL = 1140;
const LAND = 480; // bottle lands inside open gift box
const OPEN_CART_AT = 960; // cart sidebar opens as sealed box exits right

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

function BoxBack() {
  return (
    <svg
      className="absolute inset-0"
      width={BOX_W}
      height={BOX_H}
      viewBox="0 0 104 110"
      fill="none"
    >
      {/* Velvet dark interior cavity */}
      <path
        d="M14 44H90L94 54H10L14 44Z"
        fill="#040B16"
        stroke="#D9B66C"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function BoxFront() {
  return (
    <svg
      className="absolute inset-0"
      width={BOX_W}
      height={BOX_H}
      viewBox="0 0 104 110"
      fill="none"
    >
      <defs>
        <linearGradient id="gz-box-navy" x1="12" y1="46" x2="92" y2="106" gradientUnits="userSpaceOnUse">
          <stop stopColor="#122642" />
          <stop offset="0.55" stopColor="#09172B" />
          <stop offset="1" stopColor="#050E1C" />
        </linearGradient>
        <linearGradient id="gz-box-gold" x1="12" y1="44" x2="92" y2="106" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2DA9F" />
          <stop offset="0.5" stopColor="#D9B66C" />
          <stop offset="1" stopColor="#A8823A" />
        </linearGradient>
      </defs>

      {/* Main rigid box base */}
      <rect
        x="12"
        y="46"
        width="80"
        height="58"
        rx="4"
        fill="url(#gz-box-navy)"
        stroke="url(#gz-box-gold)"
        strokeWidth="1.8"
      />

      {/* Inner luxury hairline border */}
      <rect
        x="16.5"
        y="50.5"
        width="71"
        height="49"
        rx="2"
        stroke="#D9B66C"
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Vertical champagne-gold satin ribbon */}
      <rect
        x="45.5"
        y="46"
        width="13"
        height="58"
        fill="url(#gz-box-gold)"
        fillOpacity="0.88"
      />

      {/* Center navy-gold wax seal badge with G */}
      <circle
        cx="52"
        cy="75"
        r="12.5"
        fill="#081527"
        stroke="#F2DA9F"
        strokeWidth="1.6"
      />
      <text
        x="52"
        y="79.5"
        textAnchor="middle"
        fill="#F2DA9F"
        fontSize="12.5"
        fontWeight="600"
        fontFamily="Georgia, serif"
      >
        G
      </text>
    </svg>
  );
}

function BoxLid() {
  return (
    <svg
      width={BOX_W}
      height={54}
      viewBox="0 0 104 54"
      fill="none"
    >
      <defs>
        <linearGradient id="gz-lid-navy" x1="8" y1="28" x2="96" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#162E4F" />
          <stop offset="1" stopColor="#081629" />
        </linearGradient>
        <linearGradient id="gz-lid-gold" x1="20" y1="8" x2="84" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5E1AE" />
          <stop offset="0.5" stopColor="#D9B66C" />
          <stop offset="1" stopColor="#A8823A" />
        </linearGradient>
      </defs>

      {/* Gold satin ribbon bow loops */}
      <path
        d="M52 29C44 12 29 14 33 24C36 30 46 30 52 29Z"
        fill="url(#gz-lid-gold)"
        stroke="#F5E1AE"
        strokeWidth="1"
      />
      <path
        d="M52 29C60 12 75 14 71 24C68 30 58 30 52 29Z"
        fill="url(#gz-lid-gold)"
        stroke="#F5E1AE"
        strokeWidth="1"
      />
      <circle cx="52" cy="28" r="4" fill="#F5E1AE" stroke="#A8823A" strokeWidth="1" />

      {/* Rigid overhanging box lid */}
      <rect
        x="8"
        y="30"
        width="88"
        height="18"
        rx="3.5"
        fill="url(#gz-lid-navy)"
        stroke="url(#gz-lid-gold)"
        strokeWidth="1.8"
      />

      {/* Gold ribbon band over lid */}
      <rect
        x="45.5"
        y="30"
        width="13"
        height="18"
        fill="url(#gz-lid-gold)"
        fillOpacity="0.92"
      />
    </svg>
  );
}

export function CartFlyOverlay() {
  const { flyRequest, openCart, finishFly } = useCart();

  const flyRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLDivElement>(null);

  const callbacksRef = useRef({ openCart, finishFly });
  useEffect(() => {
    callbacksRef.current = { openCart, finishFly };
  });

  useLayoutEffect(() => {
    if (!flyRequest) return;

    const fly = flyRef.current;
    const box = boxRef.current;
    const lid = lidRef.current;
    const mini = miniRef.current;
    if (!fly || !box || !lid || !mini) {
      callbacksRef.current.openCart();
      callbacksRef.current.finishFly();
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { rect } = flyRequest;

    /* ---------- Geometry ---------- */
    const size = Math.max(40, Math.min(rect.width, rect.height));
    const startLeft = rect.left + (rect.width - size) / 2;
    const startTop = rect.top + (rect.height - size) / 2;
    const c0x = startLeft + size / 2;
    const c0y = startTop + size / 2;

    // Gift box rises smoothly in lower area (above mobile sticky bar)
    const Y = Math.round(Math.min(vh * 0.65, vh - BOX_H - 96));
    const X = Math.round(clamp(c0x - BOX_W / 2, 20, vw - BOX_W - 20));

    // Bottle aims into the open velvet box top
    const tx = X + ITEM_LEFT + ITEM / 2;
    const ty = Y + ITEM_TOP + ITEM / 2 - 8;
    const dx = tx - c0x;
    const dy = ty - c0y;
    const sEnd = ITEM / size;

    fly.style.left = `${startLeft}px`;
    fly.style.top = `${startTop}px`;
    fly.style.width = `${size}px`;
    fly.style.height = `${size}px`;
    fly.style.opacity = "1";

    /* ---------- 1. Bottle lifts off card & arcs into open gift box ---------- */
    const lift = { x: 0, y: -16 };
    const ctrl = {
      x: dx * 0.35,
      y: Math.min(lift.y, dy) - clamp(Math.abs(dx) * 0.22 + 75, 75, 170),
    };
    const bez = (t: number) => ({
      x: (1 - t) ** 2 * lift.x + 2 * (1 - t) * t * ctrl.x + t * t * dx,
      y: (1 - t) ** 2 * lift.y + 2 * (1 - t) * t * ctrl.y + t * t * dy,
    });
    const arcT = [0.25, 0.5, 0.75, 1];
    const arcOffsets = [0.42, 0.66, 0.85, 1].map((o) => 0.22 + 0.78 * o);
    const arcRot = [-2, 5, 3, 0];

    const flyFrames: Keyframe[] = [
      {
        transform: "translate3d(0,0,0) rotate(0deg) scale(1)",
        offset: 0,
        easing: "cubic-bezier(.2,.8,.3,1)",
      },
      {
        transform: "translate3d(0,-16px,0) rotate(-6deg) scale(1.05)",
        offset: 0.22,
        easing: "linear",
      },
      ...arcT.map((t, i) => {
        const p = bez(t);
        const s = 1.05 + (sEnd - 1.05) * (1 - (1 - t) ** 2);
        return {
          transform: `translate3d(${p.x}px,${p.y}px,0) rotate(${arcRot[i]}deg) scale(${s})`,
          offset: arcOffsets[i],
          easing: "linear",
        };
      }),
    ];

    const T = (x: number, y: number, r = 0, sy = 1) =>
      `translate3d(${x}px,${y}px,0) rotate(${r}deg) scaleY(${sy})`;

    const animations: Animation[] = [
      fly.animate(flyFrames, { duration: LAND, fill: "forwards" }),
      fly.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.96 },
          { opacity: 0, offset: 1 },
        ],
        { duration: LAND, fill: "forwards" }
      ),

      /* ---------- 2. Gift Box: rise open -> catch bottle -> lid snaps -> glide right ---------- */
      box.animate(
        [
          { transform: T(X, vh + 30, 0, 0.96), offset: 0, easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: T(X, Y, 0, 1), offset: 0.24, easing: "linear" },
          { transform: T(X, Y, 0, 1), offset: 0.42, easing: "ease-out" },
          // Subtle weight dip as bottle lands
          { transform: T(X, Y + 5, 0, 0.96), offset: 0.47, easing: "ease-out" },
          { transform: T(X, Y, 0, 1), offset: 0.54, easing: "ease-out" },
          // Tiny crisp pulse when lid snaps shut
          { transform: T(X, Y + 3, 0, 0.98), offset: 0.65, easing: "ease-out" },
          { transform: T(X, Y, 0, 1), offset: 0.71, easing: "cubic-bezier(.55,0,.78,.22)" },
          // Smooth glide left -> right into the Cart Sidebar
          { transform: T(vw + 80, Y - 4, -3, 1), offset: 1 },
        ],
        { duration: TOTAL, fill: "forwards" }
      ),
      box.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.12 },
          { opacity: 1, offset: 0.92 },
          { opacity: 0, offset: 1 },
        ],
        { duration: TOTAL, fill: "forwards" }
      ),

      /* ---------- 3. Hinged Top Lid: starts open -> swings smoothly shut after bottle enters ---------- */
      lid.animate(
        [
          {
            transform: "translate3d(-4px,-20px,0) rotate(-32deg)",
            offset: 0,
            easing: "linear",
          },
          {
            transform: "translate3d(-4px,-20px,0) rotate(-32deg)",
            offset: 0.52,
            easing: "cubic-bezier(.34,1.35,.64,1)",
          },
          {
            transform: "translate3d(0,0,0) rotate(0deg)",
            offset: 0.65,
            easing: "linear",
          },
          {
            transform: "translate3d(0,0,0) rotate(0deg)",
            offset: 1,
          },
        ],
        { duration: TOTAL, fill: "forwards" }
      ),

      /* ---------- 4. Mini bottle drops inside & tucks away as the lid closes ---------- */
      mini.animate(
        [
          { opacity: 0, transform: "translate3d(0,-12px,0)", offset: 0 },
          { opacity: 0, transform: "translate3d(0,-12px,0)", offset: 0.419 },
          {
            opacity: 1,
            transform: "translate3d(0,-12px,0)",
            offset: 0.42,
            easing: "cubic-bezier(.25,1.1,.4,1)",
          },
          { opacity: 1, transform: "translate3d(0,18px,0)", offset: 0.54 },
          { opacity: 0, transform: "translate3d(0,22px,0)", offset: 0.62 },
          { opacity: 0, transform: "translate3d(0,22px,0)", offset: 1 },
        ],
        { duration: TOTAL, fill: "forwards" }
      ),
    ];

    const openTimer = window.setTimeout(
      () => callbacksRef.current.openCart(),
      OPEN_CART_AT
    );
    const doneTimer = window.setTimeout(
      () => callbacksRef.current.finishFly(),
      TOTAL + 30
    );

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      animations.forEach((a) => a.cancel());
    };
  }, [flyRequest]);

  if (!flyRequest) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* GEZGIN Luxury Gift Box */}
      <div
        ref={boxRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{
          width: BOX_W,
          height: BOX_H,
          opacity: 0,
          transform: "translate3d(0,120vh,0)",
        }}
      >
        <div className="absolute -bottom-1.5 left-3 h-2.5 w-[80px] rounded-full bg-black/30 blur-[4px]" />
        <BoxBack />
        <div
          ref={miniRef}
          className="absolute overflow-hidden rounded-md border border-[#D9B66C]/90 bg-[#0A1626] shadow-md"
          style={{
            left: ITEM_LEFT,
            top: ITEM_TOP,
            width: ITEM,
            height: ITEM,
            opacity: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={flyRequest.imageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <BoxFront />
        {/* Separate Hinged Lid + Gold Bow */}
        <div
          ref={lidRef}
          className="absolute top-[2px] left-0 will-change-transform"
          style={{
            width: BOX_W,
            height: 54,
            transformOrigin: "10% 88%",
            transform: "translate3d(-4px,-20px,0) rotate(-32deg)",
          }}
        >
          <BoxLid />
        </div>
      </div>

      {/* Flying Perfume Bottle */}
      <div
        ref={flyRef}
        className="fixed overflow-hidden rounded-xl border border-[#D9B66C]/70 bg-[#0A1626] shadow-2xl shadow-black/45 will-change-transform"
        style={{ left: 0, top: 0, width: 0, height: 0, opacity: 0 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={flyRequest.imageUrl}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

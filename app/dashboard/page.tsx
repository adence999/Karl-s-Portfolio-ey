"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CONFIG } from "@/lib/config";
import { apiClient } from "@/lib/api";
import { clearTokens, getAccessToken, isAuthenticated } from "@/lib/auth";

interface OrderRecord {
  position_id: number;
  id: number;
  position_code: string;
  position_name: string;
}

type ApparelVisualType =
  | "tee-black"
  | "tee-white"
  | "hoodie-black"
  | "pants-black"
  | "pants-camo";

interface CatalogItem {
  code: string;
  name: string;
  price: string;
  tag: string;
  visual: ApparelVisualType;
  description: string;
}

const CATALOG_ITEMS: CatalogItem[] = [
  {
    code: "FOB-TEE-BLK",
    name: "FULL OF BLAZE Inferno Black Boxy Tee",
    price: "₱899",
    tag: "FLAME EDITION",
    visual: "tee-black",
    description: "Heavyweight jet-black drop-shoulder tee with FULL OF BLAZE flame logo print.",
  },
  {
    code: "FOB-TEE-WHT",
    name: "FULL OF BLAZE Inferno White Boxy Tee",
    price: "₱899",
    tag: "FLAME EDITION",
    visual: "tee-white",
    description: "Crisp heavyweight white tee featuring the arched FULL OF BLAZE flame graphic.",
  },
  {
    code: "FOB-HD-BLK",
    name: "FULL OF BLAZE Ember Ski-Mask Hoodie",
    price: "₱1,699",
    tag: "FRONT & BACK PRINT",
    visual: "hoodie-black",
    description: "420gsm pullover hoodie with FULL OF BLAZE chest flames & oversized Ski-Mask Grin back print.",
  },
  {
    code: "FOB-PNT-BLK",
    name: "FULL OF BLAZE Baggy Black Cargo Pants",
    price: "₱1,599",
    tag: "BACK SEAT FLAME",
    visual: "pants-black",
    description: "Wide-leg black cargo pants with oversized FULL OF BLAZE flame print across the back seat.",
  },
  {
    code: "FOB-PNT-CAMO",
    name: "FULL OF BLAZE Baggy Camo Cargo Pants",
    price: "₱1,750",
    tag: "CAMO DROP",
    visual: "pants-camo",
    description: "Wide-leg woodland camo cargo pants with utility pockets, hem straps, and single-leg FULL OF BLAZE flame print.",
  },
];

function BlazeLogoSVG({ className = "w-44 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 105" className={className} aria-label="FULL OF BLAZE">
      <defs>
        <linearGradient id="blazeOuter" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="45%" stopColor="#ea580c" />
          <stop offset="85%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id="blazeInner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <path id="blazeArc" d="M 18,86 Q 160,54 302,86" fill="none" />
      </defs>

      <path
        d="M22,82 C16,58 26,38 34,20 C37,36 44,42 47,26 C52,10 62,6 64,26 C68,14 78,8 82,24 C88,10 98,12 100,28 C108,8 122,4 124,24 C132,10 144,6 148,22 C156,4 168,4 174,22 C180,8 192,8 196,24 C204,8 216,10 220,26 C228,12 238,10 242,26 C248,10 260,12 264,28 C272,14 282,18 286,34 C292,24 302,38 298,82 Q160,52 22,82 Z"
        fill="url(#blazeOuter)"
      />
      <path
        d="M34,80 C30,62 38,48 44,36 C48,48 54,50 58,36 C64,24 72,26 74,40 C82,24 92,22 96,38 C104,22 114,20 118,36 C126,20 138,20 142,36 C150,18 164,18 170,36 C178,20 188,22 194,38 C202,22 212,24 218,38 C226,24 236,26 240,40 C248,26 258,28 262,42 C270,32 280,44 286,80 Q160,54 34,80 Z"
        fill="url(#blazeInner)"
      />
      <text
        fontSize="27"
        fontWeight="900"
        fontFamily="Impact, 'Arial Black', sans-serif"
        letterSpacing="2.5"
        fill="#ffffff"
        stroke="#111111"
        strokeWidth="4.5"
        paintOrder="stroke"
      >
        <textPath href="#blazeArc" startOffset="50%" textAnchor="middle">
          FULL OF BLAZE
        </textPath>
      </text>
      <path
        d="M 38,91 Q 160,64 282,91"
        fill="none"
        stroke="#f97316"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SkiMaskBackGraphic() {
  return (
    <g transform="translate(96, 86) scale(0.88)">
      <path
        d="M 28,96 Q 50,116 72,96 L 68,82 L 32,82 Z"
        fill="#cfc4ad"
        stroke="#09090b"
        strokeWidth="2.2"
      />
      <path
        d="M 36,86 L 38,103 M 44,88 L 45,106 M 50,88 L 50,107 M 56,88 L 55,106 M 64,86 L 62,103"
        stroke="#57534e"
        strokeWidth="1.2"
      />
      <path
        d="M 22,46 C 20,16 34,4 50,4 C 66,4 80,16 78,46 C 77,68 72,86 50,92 C 28,86 23,68 22,46 Z"
        fill="#dfd6c3"
        stroke="#09090b"
        strokeWidth="2.5"
      />
      <path
        d="M 32,12 Q 28,36 30,68 M 39,7 Q 37,38 38,76 M 45,5 Q 44,40 45,84 M 50,4 L 50,88 M 55,5 Q 56,40 55,84 M 61,7 Q 63,38 62,76 M 68,12 Q 72,36 70,68"
        fill="none"
        stroke="#78716c"
        strokeWidth="1.2"
        opacity="0.75"
      />
      <path
        d="M 28,38 Q 37,31 46,39 Q 37,46 28,38 Z"
        fill="#b45309"
        stroke="#09090b"
        strokeWidth="2.2"
      />
      <path
        d="M 31,38 Q 37,35 43,39"
        fill="none"
        stroke="#09090b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 72,38 Q 63,31 54,39 Q 63,46 72,38 Z"
        fill="#b45309"
        stroke="#09090b"
        strokeWidth="2.2"
      />
      <path
        d="M 69,38 Q 63,35 57,39"
        fill="none"
        stroke="#09090b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <ellipse
        cx="50"
        cy="67"
        rx="20"
        ry="12"
        fill="#9a3412"
        stroke="#09090b"
        strokeWidth="2.2"
      />
      <rect
        x="34"
        y="61"
        width="32"
        height="11"
        rx="4"
        fill="#fafaf9"
        stroke="#09090b"
        strokeWidth="1.6"
      />
      <line x1="34" y1="66.5" x2="66" y2="66.5" stroke="#09090b" strokeWidth="1.5" />
      <path
        d="M 40,61 L 40,72 M 45,61 L 45,72 M 50,61 L 50,72 M 55,61 L 55,72 M 60,61 L 60,72"
        stroke="#09090b"
        strokeWidth="1.2"
      />
      <path
        d="M 4,76 C 10,64 18,58 26,60 L 35,64 C 37,67 34,70 30,69 L 26,72 C 28,76 25,81 18,82 L 8,88 Z"
        fill="#c2592b"
        stroke="#09090b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M 16,72 C 16,69 20,69 20,72 C 20,76 14,76 14,71 C 14,66 23,66 23,72"
        fill="none"
        stroke="#09090b"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 96,76 C 90,64 82,58 74,60 L 65,64 C 63,67 66,70 70,69 L 74,72 C 72,76 75,81 82,82 L 92,88 Z"
        fill="#c2592b"
        stroke="#09090b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M 79,68 L 85,66 M 78,72 L 86,71 M 79,76 L 85,76"
        stroke="#09090b"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <text
        x="50"
        y="122"
        textAnchor="middle"
        fontSize="10"
        fontWeight="900"
        fontFamily="Impact, 'Arial Black', sans-serif"
        letterSpacing="1.8"
        fill="#f97316"
        stroke="#09090b"
        strokeWidth="2"
        paintOrder="stroke"
      >
        FULL OF BLAZE
      </text>
    </g>
  );
}

function ApparelArtwork({
  type,
  view = "front",
}: {
  type: ApparelVisualType;
  view?: "front" | "back";
}) {
  const uid = `${type}-${view}`;

  if (type === "hoodie-black") {
    const isBack = view === "back";
    return (
      <svg viewBox="0 0 280 265" className="w-full h-56 mx-auto drop-shadow-xl">
        <defs>
          <linearGradient id={`hoodieGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="50%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
          <linearGradient id={`hoodInnerGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09090b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
          <linearGradient id={`flameHoodie-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="50%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <path id={`hoodieArc-${uid}`} d="M 92,126 Q 140,113 188,126" fill="none" />
        </defs>

        <ellipse cx="140" cy="250" rx="82" ry="7" fill="#000000" opacity="0.5" />

        <path
          d="M 96,42 L 184,42 L 246,96 L 234,206 L 210,206 L 200,114 L 198,236 L 82,236 L 80,114 L 70,206 L 46,206 L 34,96 Z"
          fill={`url(#hoodieGrad-${uid})`}
          stroke="#3f3f46"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        <rect x="46" y="196" width="24" height="12" rx="2" fill="#121215" stroke="#3f3f46" strokeWidth="1.5" />
        <rect x="210" y="196" width="24" height="12" rx="2" fill="#121215" stroke="#3f3f46" strokeWidth="1.5" />
        <rect x="82" y="222" width="116" height="15" rx="2" fill="#121215" stroke="#3f3f46" strokeWidth="1.5" />

        {isBack ? (
          <>
            <path
              d="M 102,42 Q 104,12 140,12 Q 176,12 178,42 Q 174,68 140,72 Q 106,68 102,42 Z"
              fill="#1f1f23"
              stroke="#52525b"
              strokeWidth="2.2"
            />
            <path
              d="M 140,12 L 140,72"
              stroke="#3f3f46"
              strokeWidth="1.8"
              strokeDasharray="3 2"
            />
            <SkiMaskBackGraphic />
          </>
        ) : (
          <>
            <path
              d="M 102,44 Q 100,10 140,10 Q 180,10 178,44 Q 162,62 140,62 Q 118,62 102,44 Z"
              fill={`url(#hoodInnerGrad-${uid})`}
              stroke="#52525b"
              strokeWidth="2.2"
            />
            <path
              d="M 110,44 Q 114,20 140,20 Q 166,20 170,44 Q 154,58 140,58 Q 126,58 110,44 Z"
              fill="#09090b"
              stroke="#3f3f46"
              strokeWidth="1.5"
            />

            <path d="M 131,58 L 128,92 M 149,58 L 152,92" stroke="#e4e4e7" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="126.5" y="88" width="3" height="6" rx="1" fill="#f97316" />
            <rect x="150.5" y="88" width="3" height="6" rx="1" fill="#f97316" />

            <path
              d="M 104,162 L 176,162 L 186,216 L 94,216 Z"
              fill="#141417"
              stroke="#3f3f46"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M 104,162 L 94,186 M 176,162 L 186,186" stroke="#52525b" strokeWidth="1.5" />

            <path
              d="M 94,123 C 91,110 97,98 102,90 C 104,98 109,101 111,92 C 115,84 121,84 123,94 C 128,84 135,82 138,92 C 143,80 150,80 153,92 C 158,82 165,84 168,94 C 173,84 179,86 181,96 C 186,88 192,96 188,123 Q 140,111 94,123 Z"
              fill={`url(#flameHoodie-${uid})`}
            />
            <text
              fontSize="12"
              fontWeight="900"
              fontFamily="Impact, 'Arial Black', sans-serif"
              letterSpacing="1.2"
              fill="#ffffff"
              stroke="#09090b"
              strokeWidth="2.6"
              paintOrder="stroke"
            >
              <textPath href={`#hoodieArc-${uid}`} startOffset="50%" textAnchor="middle">
                FULL OF BLAZE
              </textPath>
            </text>
            <path
              d="M 100,129 Q 140,118 180,129"
              fill="none"
              stroke="#f97316"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    );
  }

  if (type === "tee-black" || type === "tee-white") {
    const isBlack = type === "tee-black";
    return (
      <svg viewBox="0 0 280 260" className="w-full h-56 mx-auto drop-shadow-xl">
        <defs>
          <linearGradient id={`shirtGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isBlack ? "#27272a" : "#ffffff"} />
            <stop offset="50%" stopColor={isBlack ? "#18181b" : "#f4f4f5"} />
            <stop offset="100%" stopColor={isBlack ? "#09090b" : "#e4e4e7"} />
          </linearGradient>
          <linearGradient id={`flameO-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="50%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <path id={`teeArc-${uid}`} d="M 88,124 Q 140,111 192,124" fill="none" />
        </defs>

        <ellipse cx="140" cy="246" rx="76" ry="7" fill="#000000" opacity="0.45" />

        <path
          d="M 92,28 L 114,22 Q 140,34 166,22 L 188,28 L 248,72 L 224,114 L 198,94 L 198,234 L 82,234 L 82,94 L 56,114 L 32,72 Z"
          fill={`url(#shirtGrad-${uid})`}
          stroke={isBlack ? "#3f3f46" : "#d4d4d8"}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        <path
          d="M 114,22 Q 140,44 166,22 Q 140,36 114,22 Z"
          fill={isBlack ? "#09090b" : "#d4d4d8"}
        />
        <path
          d="M 111,24 Q 140,49 169,24"
          fill="none"
          stroke={isBlack ? "#52525b" : "#a1a1aa"}
          strokeWidth="2"
        />

        <path
          d="M 82,94 L 92,28 M 198,94 L 188,28"
          stroke={isBlack ? "#3f3f46" : "#d4d4d8"}
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <path
          d="M 94,168 Q 108,182 102,226 M 186,162 Q 174,186 180,226"
          fill="none"
          stroke={isBlack ? "#27272a" : "#e4e4e7"}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <path
          d="M 92,121 C 89,108 95,96 100,88 C 102,96 107,99 109,90 C 113,82 119,82 121,92 C 126,82 133,80 136,90 C 141,78 148,78 151,90 C 156,80 163,82 166,92 C 171,82 177,84 179,94 C 184,86 190,94 188,121 Q 140,109 92,121 Z"
          fill={`url(#flameO-${uid})`}
        />
        <text
          fontSize="12.5"
          fontWeight="900"
          fontFamily="Impact, 'Arial Black', sans-serif"
          letterSpacing="1.2"
          fill="#ffffff"
          stroke="#111111"
          strokeWidth="2.6"
          paintOrder="stroke"
        >
          <textPath href={`#teeArc-${uid}`} startOffset="50%" textAnchor="middle">
            FULL OF BLAZE
          </textPath>
        </text>
        <path
          d="M 98,127 Q 140,116 182,127"
          fill="none"
          stroke="#f97316"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const isCamo = type === "pants-camo";
  const isBackPants = !isCamo && view === "back";

  return (
    <svg viewBox="0 0 280 270" className="w-full h-56 mx-auto drop-shadow-xl">
      <defs>
        <pattern id={`camo-${uid}`} width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="#4b5343" />
          <path d="M0,12 Q18,2 32,16 T64,12 L64,34 Q44,42 26,26 T0,34 Z" fill="#2b3026" />
          <path d="M10,44 Q28,34 46,48 T64,44 L64,64 L0,64 L0,52 Z" fill="#1e221b" />
          <path d="M18,6 Q34,0 44,14 Q36,24 20,18 Z" fill="#7a7b68" />
          <path d="M4,32 Q20,26 28,38 Q18,46 6,40 Z" fill="#686652" />
          <path d="M38,26 Q54,20 60,34 Q48,42 36,34 Z" fill="#85836e" />
        </pattern>

        <linearGradient id={`pantShade-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.32" />
          <stop offset="25%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
        </linearGradient>

        <linearGradient id={`legFlame-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="50%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>

        <linearGradient id={`seatFlame-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="50%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>

        <path id={`seatArc-${uid}`} d="M 80,96 Q 140,80 200,96" fill="none" />
      </defs>

      <ellipse cx="140" cy="258" rx="84" ry="7" fill="#000000" opacity="0.5" />

      <path
        d="M 88,16 L 192,16 L 204,76 L 216,154 L 222,238 L 194,244 L 156,238 L 140,112 L 124,238 L 86,244 L 58,238 L 64,154 L 76,76 Z"
        fill={isCamo ? `url(#camo-${uid})` : "#18181b"}
        stroke={isCamo ? "#3f4638" : "#3f3f46"}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M 88,16 L 192,16 L 204,76 L 216,154 L 222,238 L 194,244 L 156,238 L 140,112 L 124,238 L 86,244 L 58,238 L 64,154 L 76,76 Z"
        fill={`url(#pantShade-${uid})`}
      />

      {isBackPants ? (
        <>
          <path d="M 86,30 Q 140,34 194,30" fill="none" stroke="#27272a" strokeWidth="2" />
          <rect x="137.5" y="15" width="5" height="16" rx="1" fill="#27272a" />
          <rect x="102" y="15" width="5" height="16" rx="1" fill="#27272a" />
          <rect x="173" y="15" width="5" height="16" rx="1" fill="#27272a" />

          <path d="M 82,42 Q 140,54 198,42" fill="none" stroke="#3f3f46" strokeWidth="1.6" />
          <line x1="140" y1="32" x2="140" y2="112" stroke="#27272a" strokeWidth="2.2" />

          <path
            d="M 88,54 L 128,58 L 125,98 L 106,105 L 85,95 Z"
            fill="#121215"
            stroke="#3f3f46"
            strokeWidth="1.6"
          />
          <path
            d="M 192,54 L 152,58 L 155,98 L 174,105 L 195,95 Z"
            fill="#121215"
            stroke="#3f3f46"
            strokeWidth="1.6"
          />

          <path
            d="M 67,104 L 84,107 L 80,156 L 62,152 Z"
            fill="#121215"
            stroke="#27272a"
            strokeWidth="1.6"
          />
          <path
            d="M 213,104 L 196,107 L 200,156 L 218,152 Z"
            fill="#121215"
            stroke="#27272a"
            strokeWidth="1.6"
          />

          <path
            d="M 84,92 C 80,76 88,62 94,52 C 97,62 103,65 106,54 C 111,44 118,44 120,56 C 126,44 135,42 138,54 C 144,40 153,40 156,54 C 162,44 170,46 173,56 C 179,46 186,48 188,60 C 194,50 201,62 196,92 Q 140,76 84,92 Z"
            fill={`url(#seatFlame-${uid})`}
          />
          <text
            fontSize="15"
            fontWeight="900"
            fontFamily="Impact, 'Arial Black', sans-serif"
            letterSpacing="1.3"
            fill="#ffffff"
            stroke="#09090b"
            strokeWidth="3.2"
            paintOrder="stroke"
          >
            <textPath href={`#seatArc-${uid}`} startOffset="50%" textAnchor="middle">
              FULL OF BLAZE
            </textPath>
          </text>
          <path
            d="M 90,99 Q 140,84 190,99"
            fill="none"
            stroke="#f97316"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path d="M 86,30 Q 140,34 194,30" fill="none" stroke="#18181b" strokeWidth="2" />
          <line x1="140" y1="16" x2="140" y2="86" stroke="#18181b" strokeWidth="2" />
          <path d="M 140,32 L 148,32 L 148,78 Q 144,84 140,86" fill="none" stroke="#27272a" strokeWidth="1.5" />
          <circle cx="144" cy="23" r="3.5" fill="#e4e4e7" stroke="#27272a" strokeWidth="1" />
          <rect x="104" y="15" width="5" height="16" rx="1" fill={isCamo ? "#2b3026" : "#27272a"} />
          <rect x="171" y="15" width="5" height="16" rx="1" fill={isCamo ? "#2b3026" : "#27272a"} />

          <path d="M 86,36 L 98,66 L 76,76" fill="none" stroke="#18181b" strokeWidth="2" />
          <circle cx="91" cy="54" r="2" fill="#e4e4e7" />
          <path d="M 194,36 L 182,66 L 204,76" fill="none" stroke="#18181b" strokeWidth="2" />
          <circle cx="189" cy="54" r="2" fill="#e4e4e7" />

          <path
            d="M 67,102 L 94,106 L 90,156 L 62,152 Z"
            fill={isCamo ? "#363d30" : "#121215"}
            stroke="#18181b"
            strokeWidth="1.8"
          />
          <path d="M 66,115 L 93,119" stroke="#18181b" strokeWidth="2" />
          <path
            d="M 213,102 L 186,106 L 190,156 L 218,152 Z"
            fill={isCamo ? "#363d30" : "#121215"}
            stroke="#18181b"
            strokeWidth="1.8"
          />
          <path d="M 214,115 L 187,119" stroke="#18181b" strokeWidth="2" />
        </>
      )}

      <path
        d="M 74,174 Q 98,184 118,172 M 162,172 Q 184,184 208,174 M 66,214 Q 96,224 122,212 M 158,212 Q 186,224 216,214"
        fill="none"
        stroke="#09090b"
        strokeWidth="2"
        opacity="0.55"
      />

      <path
        d="M 60,228 L 94,234 L 92,243 L 58,237 Z"
        fill={isCamo ? "#2b3026" : "#27272a"}
        stroke="#09090b"
        strokeWidth="1.5"
      />
      <circle cx="85" cy="237" r="2.5" fill="#f4f4f5" />
      <path
        d="M 220,228 L 186,234 L 188,243 L 222,237 Z"
        fill={isCamo ? "#2b3026" : "#27272a"}
        stroke="#09090b"
        strokeWidth="1.5"
      />
      <circle cx="195" cy="237" r="2.5" fill="#f4f4f5" />

      {isCamo && (
        <g transform="translate(103, 224) rotate(-85)">
          <path
            d="M 2,4 C 0,-8 5,-18 10,-24 C 12,-16 17,-14 19,-22 C 24,-30 30,-28 32,-18 C 38,-28 45,-30 48,-18 C 54,-30 62,-30 65,-18 C 71,-28 78,-26 81,-16 C 86,-26 93,-24 95,-14 C 100,-22 106,-14 104,4 Z"
            fill={`url(#legFlame-${uid})`}
          />
          <text
            x="53"
            y="2"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="900"
            fontFamily="Impact, 'Arial Black', sans-serif"
            letterSpacing="1.4"
            fill="#ffffff"
            stroke="#09090b"
            strokeWidth="3"
            paintOrder="stroke"
          >
            FULL OF BLAZE
          </text>
        </g>
      )}
    </svg>
  );
}

function getVisualForCode(code: string): ApparelVisualType {
  const upper = code.toUpperCase();
  if (upper.includes("HD") || upper.includes("HOOD")) return "hoodie-black";
  if (upper.includes("WHT") || upper.includes("WHITE")) return "tee-white";
  if (upper.includes("CAMO")) return "pants-camo";
  if (upper.includes("PNT") || upper.includes("PANT") || upper.includes("CRG")) return "pants-black";
  return "tee-black";
}

export default function DashboardPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderCode, setOrderCode] = useState("");
  const [apparelDetails, setApparelDetails] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [hoodieSide, setHoodieSide] = useState<"front" | "back">("front");
  const [blackPantsSide, setBlackPantsSide] = useState<"front" | "back">("back");
  const [orderSides, setOrderSides] = useState<Record<number, "front" | "back">>({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient<OrderRecord[] | { data: OrderRecord[] }>(
        CONFIG.ENDPOINTS.POSITIONS,
        {
          method: "GET",
          requiresAuth: true,
        }
      );

      const rawList = Array.isArray(data)
        ? data
        : data && Array.isArray(data.data)
        ? data.data
        : [];

      const clothingOrders = rawList.filter((item) =>
        item.position_code?.toUpperCase().startsWith("FOB-")
      );

      setOrders(clothingOrders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load clothing orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(CONFIG.ROUTES.LOGIN);
      return;
    }
    fetchOrders();
  }, [router]);

  const handleSelectItem = (item: CatalogItem) => {
    setEditingId(null);
    setOrderCode(item.code);
    const shortName = item.name.replace("FULL OF BLAZE ", "");
    setApparelDetails(`${shortName} - L (x1)`);
    setError(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!orderCode.trim() || !apparelDetails.trim()) {
      setError("Please select an item above or fill in the SKU Code and Apparel Details.");
      return;
    }

    const baseCode = orderCode.trim().toUpperCase().startsWith("FOB-")
      ? orderCode.trim().toUpperCase()
      : `FOB-${orderCode.trim().toUpperCase()}`;

    const cleanDetails = apparelDetails
      .trim()
      .replace(/[—–]/g, "-")
      .slice(0, 48);

    let tokenUserId: number | undefined;
    try {
      const token = getAccessToken();
      if (token) {
        const payloadPart = JSON.parse(atob(token.split(".")[1]));
        tokenUserId = payloadPart.sub ?? payloadPart.id ?? payloadPart.userId;
      }
    } catch {
      // Ignore if token is not a standard JWT
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccessMessage(null);

      if (editingId !== null) {
        await apiClient(`${CONFIG.ENDPOINTS.POSITIONS}/${editingId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            position_code: baseCode.slice(0, 20),
            position_name: cleanDetails,
          }),
        });
        setSuccessMessage("FULL OF BLAZE order updated!");
      } else {
        const alreadyExists = orders.some(
          (o) => o.position_code.toUpperCase() === baseCode
        );
        const finalCode = alreadyExists
          ? `${baseCode}-${Math.floor(10 + Math.random() * 89)}`
          : baseCode;

        await apiClient(CONFIG.ENDPOINTS.POSITIONS, {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify({
            position_code: finalCode.slice(0, 20),
            position_name: cleanDetails,
            ...(tokenUserId !== undefined ? { id: tokenUserId } : {}),
          }),
        });
        setSuccessMessage("Order placed! Your FULL OF BLAZE piece is added below.");
      }

      setOrderCode("");
      setApparelDetails("");
      setEditingId(null);
      await fetchOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item: OrderRecord) => {
    setEditingId(item.position_id);
    setOrderCode(item.position_code);
    setApparelDetails(item.position_name);
    setError(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 480, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setOrderCode("");
    setApparelDetails("");
    setError(null);
  };

  const handleDelete = async (positionId: number) => {
    if (!confirm("Remove this FULL OF BLAZE item from your orders?")) return;

    try {
      setError(null);
      setSuccessMessage(null);
      await apiClient(`${CONFIG.ENDPOINTS.POSITIONS}/${positionId}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      setSuccessMessage("Item removed from your orders.");
      if (editingId === positionId) {
        handleCancelEdit();
      }
      await fetchOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove order.");
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 bg-neutral-900/95 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BlazeLogoSVG className="w-40 h-12" />
            <div className="hidden sm:block border-l border-neutral-800 pl-4">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                Official Streetwear Flagship
              </p>
              <p className="text-[11px] text-neutral-400">
                Heavyweight Tees, Ember Hoodies &amp; Baggy Cargo Collection
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 bg-neutral-800 hover:bg-red-600 hover:text-white rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-orange-400">
              FULL OF BLAZE — Official Apparel Lineup
            </h2>
            <span className="text-xs text-neutral-400">
              Your Bag: <strong className="text-white">{orders.length}</strong> item(s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CATALOG_ITEMS.map((item) => {
              const isHoodie = item.visual === "hoodie-black";
              const isBlackPants = item.visual === "pants-black";
              const hasToggle = isHoodie || isBlackPants;
              const currentView = isHoodie
                ? hoodieSide
                : isBlackPants
                ? blackPantsSide
                : "front";

              return (
                <div
                  key={item.code}
                  className="bg-neutral-900 border border-neutral-800 hover:border-orange-500/70 rounded-2xl p-4 flex flex-col justify-between transition shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-500/15 text-orange-400">
                        {item.tag}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400">{item.code}</span>
                    </div>

                    <div className="relative bg-gradient-to-b from-neutral-800/40 to-neutral-950 rounded-xl p-2.5 my-2 border border-neutral-800/80">
                      <ApparelArtwork type={item.visual} view={currentView} />

                      {hasToggle && (
                        <div className="mt-2 flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              isHoodie ? setHoodieSide("front") : setBlackPantsSide("front")
                            }
                            className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition ${
                              currentView === "front"
                                ? "bg-orange-600 text-white shadow"
                                : "bg-neutral-800 text-neutral-400 hover:text-white"
                            }`}
                          >
                            Front
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              isHoodie ? setHoodieSide("back") : setBlackPantsSide("back")
                            }
                            className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition ${
                              currentView === "back"
                                ? "bg-orange-600 text-white shadow"
                                : "bg-neutral-800 text-neutral-400 hover:text-white"
                            }`}
                          >
                            Back
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-white mt-2">{item.name}</h3>
                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{item.description}</p>
                    <p className="text-lg font-extrabold text-orange-400 mt-2">{item.price}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className="mt-4 w-full py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-orange-600 text-xs font-bold uppercase tracking-wider text-white transition"
                  >
                    Order This Piece
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {error && (
          <div className="p-4 rounded-xl bg-red-950/70 border border-red-700 text-red-200 text-sm">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-sm">
            {successMessage}
          </div>
        )}

        <section className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800 shadow-lg">
          <h2 className="text-base font-bold uppercase tracking-wider text-white mb-1">
            {editingId !== null
              ? `Update Your FULL OF BLAZE Order (#${editingId})`
              : "Customize & Place Order"}
          </h2>
          <p className="text-xs text-neutral-400 mb-5">
            Click &ldquo;Order This Piece&rdquo; on any tee, hoodie, or cargo pants above, adjust your size/quantity, and submit.
          </p>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                Apparel SKU Code
              </label>
              <input
                type="text"
                placeholder="e.g. FOB-PNT-BLK"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                Item Name, Size &amp; Quantity
              </label>
              <input
                type="text"
                placeholder="e.g. Ember Ski-Mask Hoodie - L (x1)"
                value={apparelDetails}
                onChange={(e) => setApparelDetails(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-700 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500"
                required
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-orange-600 hover:bg-orange-500 text-white py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider disabled:opacity-50 transition"
              >
                {submitting
                  ? "Saving..."
                  : editingId !== null
                  ? "Save Changes"
                  : "Confirm Order"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 border border-neutral-700 rounded-xl text-sm font-medium text-neutral-300 hover:bg-neutral-800 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold uppercase tracking-wider text-white">
                Your FULL OF BLAZE Orders
              </h2>
              <p className="text-xs text-neutral-400">
                Active apparel items in your order bag
              </p>
            </div>
            <button
              onClick={fetchOrders}
              className="text-xs font-bold uppercase tracking-wider text-orange-400 hover:text-orange-300 underline"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center text-sm text-neutral-400">
              Loading your FULL OF BLAZE orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center text-sm text-neutral-400">
              Your order bag is empty. Select a Tee, Ember Hoodie, or Baggy Cargo Pants above to order!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {orders.map((order) => {
                const visualType = getVisualForCode(order.position_code);
                const hasToggleOrder =
                  visualType === "hoodie-black" || visualType === "pants-black";
                const defaultSide = visualType === "pants-black" ? "back" : "front";
                const currentSide = orderSides[order.position_id] || defaultSide;

                return (
                  <div
                    key={order.position_id}
                    className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-orange-400">
                          {order.position_code}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-500">
                          Order #{order.position_id}
                        </span>
                      </div>

                      <div className="bg-gradient-to-b from-neutral-800/40 to-neutral-950 rounded-xl p-3 my-2 border border-neutral-800/70">
                        <ApparelArtwork type={visualType} view={currentSide} />

                        {hasToggleOrder && (
                          <div className="mt-2 flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setOrderSides((prev) => ({
                                  ...prev,
                                  [order.position_id]: "front",
                                }))
                              }
                              className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition ${
                                currentSide === "front"
                                  ? "bg-orange-600 text-white"
                                  : "bg-neutral-800 text-neutral-400 hover:text-white"
                              }`}
                            >
                              Front
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOrderSides((prev) => ({
                                  ...prev,
                                  [order.position_id]: "back",
                                }))
                              }
                              className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider transition ${
                                currentSide === "back"
                                  ? "bg-orange-600 text-white"
                                  : "bg-neutral-800 text-neutral-400 hover:text-white"
                              }`}
                            >
                              Back
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-white mt-2">
                        {order.position_name}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(order)}
                        className="flex-1 py-2 text-xs font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition"
                      >
                        Edit Order
                      </button>
                      <button
                        onClick={() => handleDelete(order.position_id)}
                        className="flex-1 py-2 text-xs font-bold uppercase tracking-wider text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
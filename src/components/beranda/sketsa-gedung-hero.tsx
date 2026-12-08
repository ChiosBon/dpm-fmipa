const BAY_SAYAP_KIRI = [208, 274, 340, 406, 472] as const;
const BAY_SAYAP_KANAN = [920, 986, 1052, 1118, 1184] as const;
const MULLION_ATAP_TENGAH = [656, 688, 720, 752, 784] as const;
const PILAR_PENDOPO = [574, 624, 672, 768, 816, 866] as const;

function BaySayap({ daftarX }: { daftarX: readonly number[] }) {
  return (
    <>
      {daftarX.map((x) => (
        <g key={x}>
          {/* Kolom tipis antar-ruang */}
          <rect
            x={x - 10}
            y="264"
            width="8"
            height="108"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1.25"
          />
          {/* Kisi atas */}
          <rect
            x={x + 6}
            y="249"
            width="42"
            height="10"
            rx="1"
            fill="rgba(255,255,255,0.07)"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1.1"
          />
          {/* Bingkai jendela utama */}
          <rect
            x={x + 6}
            y="276"
            width="42"
            height="68"
            rx="1"
            fill="rgba(255,255,255,0.06)"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="1.25"
          />
          <line
            x1={x + 27}
            y1="276"
            x2={x + 27}
            y2="344"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
          />
          <line
            x1={x + 6}
            y1="306"
            x2={x + 48}
            y2="306"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
          />
        </g>
      ))}
    </>
  );
}

export function SketsaGedungHero() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none h-full w-full select-none"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Sayap Kiri Bangunan */}
      <g>
        <polygon
          points="178,236 226,188 558,188 558,236"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.5"
        />
        <line
          x1="214"
          y1="202"
          x2="554"
          y2="202"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
        />
        <line
          x1="196"
          y1="219"
          x2="554"
          y2="219"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
        />
        <rect
          x="184"
          y="236"
          width="370"
          height="28"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.46)"
          strokeWidth="1.4"
        />
        <rect
          x="184"
          y="264"
          width="370"
          height="108"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="1.4"
        />
        <BaySayap daftarX={BAY_SAYAP_KIRI} />
      </g>

      {/* Sayap Kanan Bangunan */}
      <g>
        <polygon
          points="882,236 882,188 1214,188 1262,236"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.5"
        />
        <line
          x1="886"
          y1="202"
          x2="1226"
          y2="202"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
        />
        <line
          x1="886"
          y1="219"
          x2="1244"
          y2="219"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
        />
        <rect
          x="886"
          y="236"
          width="370"
          height="28"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.46)"
          strokeWidth="1.4"
        />
        <rect
          x="886"
          y="264"
          width="370"
          height="108"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="1.4"
        />
        <BaySayap daftarX={BAY_SAYAP_KANAN} />
      </g>

      {/* Pendopo / Atap Segitiga Utama Tengah */}
      <g>
        {/* Atap luar segitiga */}
        <polygon
          points="538,224 720,74 902,224"
          fill="rgba(255,255,255,0.09)"
          stroke="rgba(255,255,255,0.58)"
          strokeWidth="1.8"
        />
        <polygon
          points="554,224 720,88 886,224"
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="1.3"
        />
        {/* Segitiga rangka kaca dalam */}
        <polygon
          points="612,216 720,126 828,216"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.25"
        />
        <line
          x1="652"
          y1="184"
          x2="788"
          y2="184"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1.1"
        />
        {MULLION_ATAP_TENGAH.map((mx) => {
          const tinggiY = 126 + (Math.abs(mx - 720) / 108) * 90;
          return (
            <line
              key={mx}
              x1={mx}
              y1={tinggiY}
              x2={mx}
              y2="216"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1.1"
            />
          );
        })}

        {/* Puncak ornamen atap */}
        <line
          x1="720"
          y1="62"
          x2="720"
          y2="74"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.8"
        />

        {/* Lisplang & kanopi teras tengah */}
        <rect
          x="552"
          y="224"
          width="336"
          height="16"
          fill="rgba(255,255,255,0.09)"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.4"
        />
        <polygon
          points="548,240 892,240 882,258 558,258"
          fill="rgba(255,255,255,0.1)"
          stroke="rgba(255,255,255,0.54)"
          strokeWidth="1.45"
        />
        <rect
          x="562"
          y="258"
          width="316"
          height="12"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="1.25"
        />

        {/* Dinding belakang serambi */}
        <rect
          x="570"
          y="270"
          width="300"
          height="102"
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="1.35"
        />

        {/* Pintu masuk utama tengah */}
        <rect
          x="690"
          y="292"
          width="60"
          height="80"
          fill="rgba(255,255,255,0.09)"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.4"
        />
        <line
          x1="720"
          y1="292"
          x2="720"
          y2="372"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.2"
        />
        <line
          x1="690"
          y1="312"
          x2="750"
          y2="312"
          stroke="rgba(255,255,255,0.36)"
          strokeWidth="1.1"
        />

        {/* Jendela samping pintu */}
        {[642, 782].map((jx) => (
          <rect
            key={jx}
            x={jx}
            y="296"
            width="16"
            height="58"
            fill="rgba(255,255,255,0.06)"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.1"
          />
        ))}

        {/* Kolom utama pendopo */}
        {PILAR_PENDOPO.map((px) => (
          <g key={px}>
            <rect
              x={px - 6}
              y="260"
              width="12"
              height="112"
              fill="rgba(255,255,255,0.1)"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth="1.35"
            />
            <line
              x1={px}
              y1="264"
              x2={px}
              y2="370"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* Undakan tangga & lantai teras */}
        <rect
          x="556"
          y="372"
          width="328"
          height="9"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="1.25"
        />
        <rect
          x="544"
          y="381"
          width="352"
          height="9"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.36)"
          strokeWidth="1.15"
        />
        <line
          x1="150"
          y1="372"
          x2="1290"
          y2="372"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="1.3"
        />
      </g>

      {/* Tugu Lampu / Air Mancur Landmark di Sisi Kiri-Tengah */}
      <g>
        {/* Puncak cabang tiga */}
        <path
          d="M 382 140 Q 396 164 415 166 Q 434 164 448 140"
          stroke="rgba(255,255,255,0.62)"
          strokeWidth="2"
        />
        <path
          d="M 415 118 L 415 166"
          stroke="rgba(255,255,255,0.62)"
          strokeWidth="2"
        />
        <circle
          cx="381"
          cy="137"
          r="3.2"
          fill="rgba(255,255,255,0.45)"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.2"
        />
        <circle
          cx="415"
          cy="114"
          r="4"
          fill="rgba(255,255,255,0.5)"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.2"
        />
        <circle
          cx="449"
          cy="137"
          r="3.2"
          fill="rgba(255,255,255,0.45)"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.2"
        />

        {/* Batang obelisk vertikal */}
        <polygon
          points="411,166 419,166 423,322 407,322"
          fill="rgba(255,255,255,0.1)"
          stroke="rgba(255,255,255,0.58)"
          strokeWidth="1.6"
        />
        <line
          x1="415"
          y1="172"
          x2="415"
          y2="320"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.1"
        />

        {/* Dudukan bertingkat */}
        <rect
          x="398"
          y="322"
          width="34"
          height="12"
          rx="2"
          fill="rgba(255,255,255,0.11)"
          stroke="rgba(255,255,255,0.54)"
          strokeWidth="1.4"
        />
        <rect
          x="374"
          y="334"
          width="82"
          height="14"
          rx="3"
          fill="rgba(255,255,255,0.1)"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.4"
        />
        <rect
          x="352"
          y="348"
          width="126"
          height="18"
          rx="4"
          fill="rgba(255,255,255,0.09)"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.4"
        />
      </g>

      {/* Pohon Besar Sisi Kiri */}
      <g>
        <path
          d="M 88 416 L 88 286 M 96 416 L 96 292 M 88 312 L 58 268 M 96 300 L 136 254"
          stroke="rgba(255,255,255,0.44)"
          strokeWidth="2.2"
        />
        <path
          d="M -16 322 C -26 286 6 252 38 258 C 28 216 62 184 102 192 C 118 148 168 144 196 176 C 232 174 258 206 244 242 C 266 266 256 308 220 318 C 218 352 172 368 144 348 C 118 366 72 360 54 338 C 24 352 -6 344 -16 322 Z"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.54)"
          strokeWidth="1.65"
        />
        <path
          d="M 46 276 C 62 246 102 242 122 268 M 136 226 C 158 202 196 210 206 238 M 156 296 C 180 284 206 296 208 318"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
        />
      </g>

      {/* Semak Depan Kiri dekat Tugu */}
      <g>
        <path
          d="M 152 396 C 148 364 176 342 204 354 C 214 328 252 326 268 350 C 296 340 330 360 326 392 Z"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.46)"
          strokeWidth="1.4"
        />
        <path
          d="M 278 400 C 276 376 302 362 324 374 C 338 354 372 362 374 394 Z"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="1.25"
        />
      </g>

      {/* Pepohonan & Semak Sisi Kanan */}
      <g>
        {/* Pohon ramping tengah-kanan */}
        <path
          d="M 1296 416 L 1296 266"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="2"
        />
        <path
          d="M 1246 318 C 1228 286 1248 248 1278 246 C 1278 206 1318 188 1344 218 C 1372 214 1396 246 1384 278 C 1402 302 1388 338 1354 342 C 1330 356 1266 346 1246 318 Z"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.55"
        />
        {/* Kanopi besar tepi kanan */}
        <path
          d="M 1348 340 C 1344 294 1374 252 1412 254 C 1424 218 1456 204 1476 226 L 1476 396 L 1364 396 C 1342 380 1338 356 1348 340 Z"
          fill="rgba(255,255,255,0.07)"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.5"
        />
        {/* Semak depan kanan */}
        <path
          d="M 1118 398 C 1116 372 1142 356 1166 368 C 1180 342 1220 344 1234 368 C 1258 358 1288 376 1286 402 Z"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  );
}

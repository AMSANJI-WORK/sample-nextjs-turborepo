import { useId } from "react";
const silhouettes = {
  arc: "M95 46H145L146 77C147 100 191 96 191 153C191 181 174 200 155 214H85C67 200 49 181 49 153C49 96 93 100 94 77Z",
  reel: "M75 41H155L149 65C148 90 177 101 177 133L165 200Q164 215 150 215H83Q69 215 68 200L61 130Q60 102 83 77Z",
  drop: "M26 112H214Q201 179 158 192L154 204H86L82 192Q39 179 26 112Z",
  loop: "M90 64H150V82C198 96 208 171 160 204L155 214H85L80 204C32 171 42 96 90 82Z M120 109C82 109 82 182 120 182C158 182 158 109 120 109Z",
  flare: "M77 26Q103 44 156 32L142 92Q193 148 156 215H84Q47 148 98 92Z",
  cove: "M65 70H175L166 96Q194 119 188 159Q182 197 164 214H76Q58 197 52 159Q46 119 74 96Z",
};
const profiles = {
  arc: [120, 46, 25],
  reel: [115, 41, 40],
  drop: [120, 112, 94],
  loop: [120, 64, 30],
  flare: [117, 30, 39],
  cove: [120, 70, 55],
} as const;
export type Shape = keyof typeof silhouettes;
export function Vessel({ shape, color }: { shape: Shape; color: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [x, y, rx] = profiles[shape];
  const fill = (suffix: string) => `url(#${uid}${suffix})`;
  const handle = shape === "reel" || shape === "flare";
  return (
    <svg viewBox="0 0 240 248" aria-hidden="true" className="vessel">
      <defs>
        <radialGradient id={uid + "shadow"}>
          <stop stopOpacity=".32" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={uid + "glaze"} x1="0%" y1="0%" x2="95%" y2="12%">
          <stop stopColor="#2b170f" stopOpacity=".21" />
          <stop offset=".18" stopColor="#fffddb" stopOpacity=".26" />
          <stop offset=".37" stopColor="#fff6e2" stopOpacity=".1" />
          <stop offset=".57" stopColor="#29160d" stopOpacity=".04" />
          <stop offset=".92" stopColor="#210e0b" stopOpacity=".46" />
          <stop offset="1" stopColor="#341b09" stopOpacity=".21" />
        </linearGradient>
        <pattern
          id={uid + "sand"}
          width="17"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="7" cy="4" r=".55" fillOpacity=".42" />
          <circle cx="2" cy="6" r=".47" fill="white" opacity=".39" />
          <circle cx="13" cy="9" r=".4" opacity=".35" />
          <path
            d="M0 11H17M0 9H17M0 1H17M0 4H17"
            stroke="white"
            strokeOpacity=".06"
            strokeWidth=".5"
          />
        </pattern>
      </defs>
      <ellipse
        cx="136"
        cy={shape === "drop" ? 205 : 214}
        rx="98"
        ry="15"
        fill={fill("shadow")}
      />
      {handle && (
        <path
          d="M145 71C222 48 215 139 170 151"
          stroke={color}
          fill="none"
          strokeWidth="15"
        />
      )}
      <path d={silhouettes[shape]} fillRule="evenodd" fill={color} />
      <path d={silhouettes[shape]} fillRule="evenodd" fill={fill("glaze")} />
      <path d={silhouettes[shape]} fillRule="evenodd" fill={fill("sand")} />
      <ellipse cx={x} cy={y} rx={rx} ry={rx / 7} fill={color} />
      <ellipse
        cx={x}
        cy={y}
        rx={rx - 3}
        ry={rx / 8}
        fill="#28150e"
        opacity=".65"
      />
    </svg>
  );
}

import type { Task } from "@/lib/documents/tasks";

// Inline so that the examples work before hydration, without a document renderer.
export function TaskDiagram({ task }: { task: Task }) {
  const sheet = (
    x: number,
    y: number,
    w: number,
    h: number,
    text = "",
    accent = false,
  ) => (
    <g transform={"translate(" + x + " " + y + ")"}>
      <rect
        width={w}
        height={h}
        rx={3}
        fill={accent ? "#fff1e9" : "#fff"}
        stroke={accent ? "#b93629" : "#8a8074"}
      />
      {text && (
        <text
          x={w / 2}
          y={h / 2 + 4}
          textAnchor="middle"
          fontSize={text.length > 3 ? 10 : 13}
          fontWeight="600"
          fill={accent ? "#ad3424" : "#403c36"}
        >
          {text}
        </text>
      )}
    </g>
  );
  const bars = (x: number, y: number, scale: number) => (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      fill="#37352e"
    >
      {[1, 4, 8, 11, 15, 20, 23, 27, 31, 34, 37, 42].map((n, i) => (
        <rect key={n} x={n} width={(i % 3) + 1} height="18" />
      ))}
      <path d="M1 22h42M1 26h26" stroke="#887d71" strokeWidth="1.5" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 260 112"
      className="mx-auto block w-full max-w-[19rem]"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M114 56h30m-7-7 7 7-7 7"
        stroke="#b93629"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {task === "blank" && (
        <>
          {sheet(7, 33, 30, 46, "1")}
          {sheet(41, 33, 30, 46)}
          {sheet(75, 33, 30, 46, "3")}
          <path d="m51 51 10 10m0-10-10 10" stroke="#b93629" strokeWidth="2" />
          {sheet(162, 26, 40, 60, "1", true)}
          {sheet(208, 26, 40, 60, "3", true)}
        </>
      )}
      {task === "resize" && (
        <>
          {sheet(9, 27, 43, 58, "A4")}
          {sheet(58, 38, 43, 47, "Letter")}
          {sheet(158, 24, 45, 64, "A4", true)}
          {sheet(209, 24, 45, 64, "A4", true)}
        </>
      )}
      {task === "label" && (
        <>
          {sheet(24, 11, 64, 90)}
          {bars(36, 24, 0.9)}
          <rect
            x="30"
            y="17"
            width="52"
            height="41"
            rx={2}
            stroke="#b93629"
            strokeDasharray="3 2"
          />
          <path
            d="M32 68h48m-48 6h46m-46 6h27"
            stroke="#bfb7ab"
            strokeWidth="2"
          />
          {sheet(175, 10, 61, 92, "", true)}
          {bars(183, 54, 1)}
          <path
            d="M184 26h32m-32 6h41m-41 6h22"
            stroke="#a73d2b"
            strokeWidth="2"
          />
        </>
      )}
      {task === "compare" && (
        <>
          {sheet(24, 11, 64, 90, "120")}
          {sheet(175, 11, 64, 90, "145", true)}
          <path
            d="M33 30h46M33 36h23M33 76h46M184 30h46M184 36h23M184 76h46"
            stroke="#bfb7ab"
            strokeWidth="2"
          />
          <path d="M41 56h30" stroke="#b93629" strokeWidth="2" />
          <path d="M192 64h30" stroke="#287055" strokeWidth="2" />
        </>
      )}
      {task === "markdown" && (
        <>
          {sheet(24, 11, 64, 90, "PDF")}
          {sheet(175, 11, 64, 90, ".md", true)}
          <path
            d="M34 30h29m-29 44h43m-43 6h31m139-50h22m-33 44h32m-32 6h27"
            stroke="#94897c"
            strokeWidth="2"
          />
          <text x="185" y="35" fill="#b93629" fontSize="15" fontWeight="700">
            #
          </text>
          <path d="M185 74h5m-5 6h5" stroke="#b93629" strokeWidth={2} />
        </>
      )}
    </svg>
  );
}

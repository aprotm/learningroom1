"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";
import type {
  BasePairKey,
  MoleculeKey,
  ScienceLab3DSceneProps,
  ScienceLabKey,
} from "./ScienceLab3DScene";

const SCIENCE_SUBJECTS = [
  {
    id: "li",
    name: "Vật lí",
    group: "Tự nhiên",
    tip: "Đổi đơn vị chuẩn SI trước khi điền số.",
  },
  {
    id: "hoa",
    name: "Hóa học",
    group: "Tự nhiên",
    tip: "Đọc kỹ dữ liệu phổ/phương trình cân bằng.",
  },
  {
    id: "sinh",
    name: "Sinh học",
    group: "Tự nhiên",
    tip: "Ghi nhớ quy tắc làm tròn trong xác suất di truyền.",
  },
  {
    id: "su",
    name: "Lịch sử",
    group: "Xã hội",
    tip: "Bám sát mốc thời gian và nguồn tư liệu.",
  },
  {
    id: "dia",
    name: "Địa lí",
    group: "Xã hội",
    tip: "Đọc kỹ đơn vị trục biểu đồ trước khi nhận xét.",
  },
] as const;

type SubjectId = (typeof SCIENCE_SUBJECTS)[number]["id"];

const NATURAL_LAB_META: Record<
  ScienceLabKey,
  {
    name: string;
    stageTitle: string;
    ariaLabel: string;
    legend: ReadonlyArray<{ label: string; colorHex: string }>;
  }
> = {
  li: {
    name: "Vật lí",
    stageTitle: "Phòng thí nghiệm 3D · Vật lí: Con lắc lò xo & Động năng chuẩn SI",
    ariaLabel:
      "Mô phỏng 3D con lắc lò xo dao động điều hòa với biểu đồ động năng và thế năng theo chuẩn đơn vị SI",
    legend: [
      { label: "Vật m = 0,5 kg / Động năng Wđ", colorHex: "#047857" },
      { label: "Vận tốc v / Thế năng Wt", colorHex: "#C96442" },
      { label: "Vị trí cân bằng (O)", colorHex: "#78716C" },
    ],
  },
  hoa: {
    name: "Hóa học",
    stageTitle: "Phòng thí nghiệm 3D · Hóa học: Hình học phân tử & Góc liên kết",
    ariaLabel:
      "Mô phỏng 3D cấu trúc không gian phân tử CH4, H2O và CO2 kèm góc liên kết",
    legend: [
      { label: "Cacbon (C)", colorHex: "#141413" },
      { label: "Oxi (O)", colorHex: "#C96442" },
      { label: "Hiđro (H)", colorHex: "#D6D3D1" },
      { label: "Góc liên kết", colorHex: "#047857" },
    ],
  },
  sinh: {
    name: "Sinh học",
    stageTitle: "Phòng thí nghiệm 3D · Sinh học: Chuỗi xoắn kép ADN & Liên kết hiđrô",
    ariaLabel:
      "Mô phỏng 3D chuỗi xoắn kép ADN hiển thị cặp bazơ nitơ A-T và G-C theo nguyên tắc Chargaff",
    legend: [
      { label: "Cặp A–T (2 liên kết H)", colorHex: "#047857" },
      { label: "Cặp G–C (3 liên kết H)", colorHex: "#C96442" },
      { label: "Khung đường – photphat", colorHex: "#141413" },
    ],
  },
};

const MOLECULE_INFO: Record<
  MoleculeKey,
  {
    label: string;
    shortLabel: string;
    angle: string;
    hybridization: string;
    geometry: string;
    polarity: string;
  }
> = {
  ch4: {
    label: "CH₄ — Tứ diện đều 109,5°",
    shortLabel: "CH₄ (109,5°)",
    angle: "109,5°",
    hybridization: "sp³",
    geometry: "Tứ diện đều",
    polarity: "Đối xứng hoàn toàn, phân tử không phân cực.",
  },
  h2o: {
    label: "H₂O — Góc 104,5°",
    shortLabel: "H₂O (104,5°)",
    angle: "104,5°",
    hybridization: "sp³ (2 cặp e tự do)",
    geometry: "Góc (chữ V)",
    polarity: "2 cặp electron tự do nén góc liên kết từ 109,5° xuống 104,5°, phân tử phân cực.",
  },
  co2: {
    label: "CO₂ — Thẳng hàng 180°",
    shortLabel: "CO₂ (180°)",
    angle: "180°",
    hybridization: "sp",
    geometry: "Thẳng hàng (O=C=O)",
    polarity: "Hai liên kết đôi C=O ngược chiều triệt tiêu nhau, phân tử không phân cực.",
  },
};

interface Science2DFallbackProps {
  mode: ScienceLabKey | "none";
  velocity: number;
  molecule: MoleculeKey;
  selectedBasePair: BasePairKey;
}

function Science2DFallbackSvg({
  mode,
  velocity,
  molecule,
  selectedBasePair,
}: Science2DFallbackProps) {
  const uid = useId();
  const arrowId = `${uid}-arrow`;
  const arrowTerracottaId = `${uid}-arrow-terracotta`;
  const clipId = `${uid}-clip`;

  if (mode === "none") {
    return (
      <svg
        viewBox="0 0 560 270"
        className="w-full h-auto"
        role="img"
        aria-label="Sơ đồ cấu trúc Tuyến Khoa học B1 chọn 3 trong 5 môn"
      >
        <defs>
          <AxisArrowDef id={arrowId} color="#141413" />
          <clipPath id={clipId}>
            <rect x="0" y="0" width="560" height="270" rx="12" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="560" height="270" fill="#FAF9F5" />
          <text
            x="280"
            y="28"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#141413"
          >
            SƠ ĐỒ TUYẾN B1 · CHỌN 3 TRONG 5 MÔN (50 CÂU / 60 PHÚT)
          </text>

          {/* Top 5 Subject Nodes */}
          {[
            { label: "Vật lí", sub: "Tự nhiên", x: 64, natural: true },
            { label: "Hóa học", sub: "Tự nhiên", x: 172, natural: true },
            { label: "Sinh học", sub: "Tự nhiên", x: 280, natural: true },
            { label: "Lịch sử", sub: "Xã hội", x: 388, natural: false },
            { label: "Địa lí", sub: "Xã hội", x: 496, natural: false },
          ].map((item) => (
            <g key={item.label}>
              <rect
                x={item.x - 44}
                y="48"
                width="88"
                height="50"
                rx="10"
                fill={item.natural ? "#EBF5F0" : "#FBF2EE"}
                stroke={item.natural ? "#047857" : "#C96442"}
                strokeWidth="1.5"
              />
              <text
                x={item.x}
                y="70"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#141413"
              >
                {item.label}
              </text>
              <text
                x={item.x}
                y="88"
                textAnchor="middle"
                fontSize="12"
                fill={item.natural ? "#065F46" : "#9A4326"}
              >
                {item.sub}
              </text>
              <line
                x1={item.x}
                y1="98"
                x2="280"
                y2="140"
                stroke={item.natural ? "#047857" : "#C96442"}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            </g>
          ))}

          {/* Target B1 Structure Box */}
          <rect
            x="90"
            y="142"
            width="380"
            height="104"
            rx="12"
            fill="#FFFFFF"
            stroke="#E6E2D8"
            strokeWidth="1.5"
          />
          <text
            x="280"
            y="168"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#047857"
          >
            Tổ hợp 3 môn đã chọn: 3 × (16–17 câu) = 50 câu / 60 phút
          </text>
          <text
            x="280"
            y="194"
            textAnchor="middle"
            fontSize="12"
            fill="#141413"
          >
            Mỗi môn Tự nhiên (Lí, Hóa, Sinh) có tối thiểu 01 câu điền đáp án chuẩn SI.
          </text>
          <text
            x="280"
            y="218"
            textAnchor="middle"
            fontSize="12"
            fill="#57534E"
          >
            Mỗi chùm ngữ liệu Khoa học B1 gồm 1 bảng/thí nghiệm kèm 3 câu hỏi con.
          </text>
        </g>
      </svg>
    );
  }

  if (mode === "li") {
    const kineticJ = 0.5 * 0.5 * velocity * velocity;
    const kmh = Math.round(velocity * 3.6);
    const barFill = Math.max(24, Math.min(132, (kineticJ / 225) * 132));
    return (
      <svg
        viewBox="0 0 560 270"
        className="w-full h-auto"
        role="img"
        aria-label="Hình chiếu 2D con lắc lò xo và biểu đồ động năng chuẩn SI"
      >
        <defs>
          <AxisArrowDef id={arrowId} color="#141413" />
          <AxisArrowDef id={arrowTerracottaId} color="#C96442" />
          <clipPath id={clipId}>
            <rect x="0" y="0" width="560" height="270" rx="12" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="560" height="270" fill="#FAF9F5" />
          <text
            x="280"
            y="26"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#141413"
          >
            VẬT LÍ B1 · CON LẮC LÒ XO &amp; ĐỘNG NĂNG TẠI VỊ TRÍ CÂN BẰNG
          </text>

          {/* Stand */}
          <line x1="54" y1="46" x2="54" y2="238" stroke="#141413" strokeWidth="3" />
          <line x1="54" y1="48" x2="178" y2="48" stroke="#141413" strokeWidth="3" />
          <line x1="36" y1="238" x2="260" y2="238" stroke="#57534E" strokeWidth="2" />

          {/* Spring Zigzag */}
          <polyline
            points="160,48 160,64 146,74 174,86 146,98 174,110 146,122 174,134 160,144 160,158"
            fill="none"
            stroke="#57534E"
            strokeWidth="2.2"
          />

          {/* Equilibrium line */}
          <line
            x1="64"
            y1="180"
            x2="255"
            y2="180"
            stroke="#78716C"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
          <text
            x="124"
            y="172"
            textAnchor="end"
            fontSize="12"
            fill="#57534E"
            fontFamily={MATH_FONT}
          >
            O (VTCB)
          </text>

          {/* Mass block */}
          <rect
            x="132"
            y="158"
            width="56"
            height="44"
            rx="6"
            fill="#047857"
            stroke="#065F46"
            strokeWidth="1.5"
          />
          <text x="160" y="185" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
            0,5 kg
          </text>

          {/* Velocity arrow */}
          <line
            x1="205"
            y1="196"
            x2="205"
            y2="128"
            stroke="#C96442"
            strokeWidth="2.4"
            markerEnd={`url(#${arrowTerracottaId})`}
          />
          <text x="216" y="144" fontSize="12" fontWeight="700" fill="#9A4326">
            v = {velocity} m/s
          </text>

          {/* Energy & SI Readout Box */}
          <rect
            x="286"
            y="50"
            width="244"
            height="190"
            rx="12"
            fill="#FFFFFF"
            stroke="#E6E2D8"
            strokeWidth="1.5"
          />
          <text x="304" y="76" fontSize="13" fontWeight="700" fill="#141413">
            Quy đổi chuẩn SI &amp; Động năng
          </text>
          <text x="304" y="100" fontSize="12" fill="#57534E">
            • m = 500 g = 0,5 kg
          </text>
          <text x="304" y="120" fontSize="12" fill="#57534E">
            • v = {kmh} km/h = {velocity} m/s
          </text>
          <text x="304" y="144" fontSize="13" fontWeight="700" fill="#047857" fontFamily={MATH_FONT}>
            Wđ = ½·m·v² = {vnNum(kineticJ, 1)} J
          </text>

          {/* Energy Bars */}
          <text x="304" y="176" fontSize="12" fontWeight="600" fill="#065F46">
            Động năng Wđ
          </text>
          <rect x="304" y="184" width="196" height="14" rx="4" fill="#F2EFE9" />
          <rect x="304" y="184" width={barFill * 1.48} height="14" rx="4" fill="#059669" />

          <text x="304" y="216" fontSize="12" fontWeight="600" fill="#9A4326">
            Thế năng Wt (tại VTCB = 0)
          </text>
          <rect x="304" y="222" width="196" height="10" rx="4" fill="#F2EFE9" />
        </g>
      </svg>
    );
  }

  if (mode === "hoa") {
    const info = MOLECULE_INFO[molecule];
    return (
      <svg
        viewBox="0 0 560 270"
        className="w-full h-auto"
        role="img"
        aria-label={`Hình chiếu 2D phân tử ${info.shortLabel}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="560" height="270" rx="12" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="560" height="270" fill="#FAF9F5" />
          <text
            x="280"
            y="26"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#141413"
          >
            HÓA HỌC B1 · CẤU TRÚC KHÔNG GIAN PHÂN TỬ ({info.shortLabel})
          </text>

          {/* Left Molecule Diagram Box */}
          <rect
            x="26"
            y="44"
            width="244"
            height="200"
            rx="12"
            fill="#FFFFFF"
            stroke="#E6E2D8"
            strokeWidth="1.5"
          />

          {molecule === "ch4" && (
            <g>
              <line x1="148" y1="144" x2="148" y2="76" stroke="#57534E" strokeWidth="4" />
              <line x1="148" y1="144" x2="212" y2="170" stroke="#57534E" strokeWidth="4" />
              <line x1="148" y1="144" x2="94" y2="190" stroke="#57534E" strokeWidth="4" />
              <line x1="148" y1="144" x2="98" y2="128" stroke="#57534E" strokeWidth="3" strokeDasharray="4 3" />
              <path d="M 148 112 A 32 32 0 0 1 178 156" fill="none" stroke="#047857" strokeWidth="2.2" />
              <text x="186" y="130" fontSize="12" fontWeight="700" fill="#047857">
                109,5°
              </text>
              <circle cx="148" cy="144" r="20" fill="#141413" />
              <text x="148" y="149" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                C
              </text>
              {[
                { x: 148, y: 76 },
                { x: 212, y: 170 },
                { x: 94, y: 190 },
                { x: 98, y: 128 },
              ].map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r="13" fill="#FAF9F5" stroke="#57534E" strokeWidth="1.5" />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#141413">
                    H
                  </text>
                </g>
              ))}
            </g>
          )}

          {molecule === "h2o" && (
            <g>
              <line x1="148" y1="112" x2="94" y2="188" stroke="#57534E" strokeWidth="4.5" />
              <line x1="148" y1="112" x2="202" y2="188" stroke="#57534E" strokeWidth="4.5" />
              <path d="M 124 146 A 36 36 0 0 0 172 146" fill="none" stroke="#047857" strokeWidth="2.2" />
              <text x="148" y="174" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">
                104,5°
              </text>
              <circle cx="148" cy="112" r="22" fill="#C96442" />
              <text x="148" y="117" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                O
              </text>
              {[
                { x: 94, y: 188 },
                { x: 202, y: 188 },
              ].map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r="14" fill="#FAF9F5" stroke="#57534E" strokeWidth="1.5" />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#141413">
                    H
                  </text>
                </g>
              ))}
            </g>
          )}

          {molecule === "co2" && (
            <g>
              <line x1="74" y1="146" x2="222" y2="146" stroke="#57534E" strokeWidth="3" />
              <line x1="74" y1="154" x2="222" y2="154" stroke="#57534E" strokeWidth="3" />
              <path d="M 110 148 A 38 38 0 0 1 186 148" fill="none" stroke="#047857" strokeWidth="2.2" />
              <text x="148" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">
                180°
              </text>
              <circle cx="148" cy="150" r="19" fill="#141413" />
              <text x="148" y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                C
              </text>
              {[74, 222].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="150" r="19" fill="#C96442" />
                  <text x={cx} y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                    O
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* Right Info Box */}
          <rect
            x="288"
            y="44"
            width="244"
            height="200"
            rx="12"
            fill="#FFFFFF"
            stroke="#E6E2D8"
            strokeWidth="1.5"
          />
          <text x="306" y="74" fontSize="13" fontWeight="700" fill="#141413">
            Thông số liên kết
          </text>
          <text x="306" y="102" fontSize="12" fill="#57534E">
            • Dạng hình học: {info.geometry}
          </text>
          <text x="306" y="126" fontSize="12" fill="#047857" fontWeight="700">
            • Góc liên kết: {info.angle}
          </text>
          <text x="306" y="150" fontSize="12" fill="#57534E">
            • Trạng thái lai hóa: {info.hybridization}
          </text>
          <text x="306" y="182" fontSize="12" fontWeight="600" fill="#9A4326">
            Nhận xét độ phân cực:
          </text>
          <foreignObject x="306" y="190" width="210" height="48">
            <div className="text-xs text-[#57534E] leading-snug">{info.polarity}</div>
          </foreignObject>
        </g>
      </svg>
    );
  }

  // mode === "sinh"
  const pairs: readonly BasePairKey[] = ["AT", "GC", "AT", "GC", "AT", "GC"];
  return (
    <svg
      viewBox="0 0 560 270"
      className="w-full h-auto"
      role="img"
      aria-label="Sơ đồ 2D cấu trúc ADN và liên kết hiđrô giữa các cặp bazơ nitơ"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="560" height="270" rx="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="560" height="270" fill="#FAF9F5" />
        <text
          x="280"
          y="26"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#141413"
        >
          SINH HỌC B1 · NGUYÊN TẮC BỔ SUNG ADN &amp; QUY TẮC CHARGAFF
        </text>

        {/* Left DNA Ladder */}
        <rect
          x="26"
          y="44"
          width="244"
          height="200"
          rx="12"
          fill="#FFFFFF"
          stroke="#E6E2D8"
          strokeWidth="1.5"
        />
        <line x1="70" y1="66" x2="70" y2="226" stroke="#141413" strokeWidth="4" />
        <line x1="226" y1="66" x2="226" y2="226" stroke="#57534E" strokeWidth="4" />
        <text x="70" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#141413">
          3&apos;–5&apos;
        </text>
        <text x="226" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#57534E">
          5&apos;–3&apos;
        </text>

        {pairs.map((p, idx) => {
          const y = 80 + idx * 26;
          const isAT = p === "AT";
          const active = p === selectedBasePair;
          const color = isAT ? "#047857" : "#C96442";
          const opacity = active ? 1 : 0.38;
          return (
            <g key={idx} opacity={opacity}>
              <line x1="72" y1={y} x2="128" y2={y} stroke={color} strokeWidth="5" />
              <line x1="168" y1={y} x2="224" y2={y} stroke={color} strokeWidth="5" />
              <text x="88" y={y - 5} fontSize="12" fontWeight="700" fill={color}>
                {isAT ? "A" : "G"}
              </text>
              <text x="200" y={y - 5} fontSize="12" fontWeight="700" fill={color}>
                {isAT ? "T" : "C"}
              </text>
              {isAT ? (
                <>
                  <line x1="133" y1={y - 3} x2="163" y2={y - 3} stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                  <line x1="133" y1={y + 3} x2="163" y2={y + 3} stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                </>
              ) : (
                <>
                  <line x1="133" y1={y - 5} x2="163" y2={y - 5} stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                  <line x1="133" y1={y} x2="163" y2={y} stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                  <line x1="133" y1={y + 5} x2="163" y2={y + 5} stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                </>
              )}
            </g>
          );
        })}

        {/* Right Chargaff Box */}
        <rect
          x="288"
          y="44"
          width="244"
          height="200"
          rx="12"
          fill="#FFFFFF"
          stroke="#E6E2D8"
          strokeWidth="1.5"
        />
        <text x="306" y="74" fontSize="13" fontWeight="700" fill="#141413">
          Công thức giải nhanh Di truyền
        </text>
        <text x="306" y="102" fontSize="12" fill="#047857" fontWeight="700">
          • A liên kết T bằng 2 liên kết hiđrô
        </text>
        <text x="306" y="126" fontSize="12" fill="#9A4326" fontWeight="700">
          • G liên kết C bằng 3 liên kết hiđrô
        </text>
        <text x="306" y="156" fontSize="12" fill="#141413" fontFamily={MATH_FONT}>
          • Quy tắc Chargaff: A = T; G = C
        </text>
        <text x="306" y="180" fontSize="12" fill="#57534E" fontFamily={MATH_FONT}>
          • A + G = T + C = 50% tổng số nu
        </text>
        <text x="306" y="206" fontSize="12" fontWeight="700" fill="#141413" fontFamily={MATH_FONT}>
          • Tổng liên kết H = 2A + 3G = N + G
        </text>
      </g>
    </svg>
  );
}

const ScienceLab3DScene = dynamic<ScienceLab3DSceneProps>(
  () => import("./ScienceLab3DScene").then((m) => m.ScienceLab3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
        <Science2DFallbackSvg
          mode="li"
          velocity={20}
          molecule="ch4"
          selectedBasePair="AT"
        />
      </div>
    ),
  }
);

export function ScienceSelector3DWidget({
  isPrint = false,
}: {
  isPrint?: boolean;
}) {
  const velocitySliderId = useId();
  const [selected, setSelected] = useState<SubjectId[]>(["li", "hoa", "sinh"]);
  const [activeLab, setActiveLab] = useState<ScienceLabKey>("li");
  const [cameraPreset, setCameraPreset] = useState<string>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  // Physics state: m = 0,5 kg, v in [10..30] m/s (36..108 km/h)
  const [velocity, setVelocity] = useState<number>(20);

  // Chemistry state
  const [molecule, setMolecule] = useState<MoleculeKey>("ch4");

  // Biology state
  const [selectedBasePair, setSelectedBasePair] = useState<BasePairKey>("AT");

  function toggleSubject(id: SubjectId) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function quickSelectNatural(id: ScienceLabKey) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev;
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
    setActiveLab(id);
    setCameraPreset("iso");
    setResetNonce((n) => n + 1);
  }

  const selectedNaturalSubjects = useMemo(
    () =>
      SCIENCE_SUBJECTS.filter(
        (s): s is (typeof SCIENCE_SUBJECTS)[number] & { id: ScienceLabKey } =>
          (s.id === "li" || s.id === "hoa" || s.id === "sinh") &&
          selected.includes(s.id)
      ),
    [selected]
  );

  // Keep activeLab synchronized with currently selected Natural Sciences
  useEffect(() => {
    if (selectedNaturalSubjects.length === 0) return;
    if (!selectedNaturalSubjects.some((s) => s.id === activeLab)) {
      setActiveLab(selectedNaturalSubjects[0].id);
      setCameraPreset("iso");
      setResetNonce((n) => n + 1);
    }
  }, [selectedNaturalSubjects, activeLab]);

  const kineticJ = 0.5 * 0.5 * velocity * velocity;
  const speedKmh = Math.round(velocity * 3.6);
  const currentMeta = NATURAL_LAB_META[activeLab];
  const currentMol = MOLECULE_INFO[molecule];

  const statusBadge =
    activeLab === "li"
      ? `Wđ = ${vnNum(kineticJ, 1)} J`
      : activeLab === "hoa"
      ? currentMol.shortLabel
      : selectedBasePair === "AT"
      ? "A–T · 2 lk H"
      : "G–C · 3 lk H";

  const fallback2D = (
    <Science2DFallbackSvg
      mode={selectedNaturalSubjects.length === 0 ? "none" : activeLab}
      velocity={velocity}
      molecule={molecule}
      selectedBasePair={selectedBasePair}
    />
  );

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      {/* 1. Preserved 3-of-5 Subject Selector */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#141413]">
            Chọn tối đa 3 trong 5 môn Tuyến Khoa học B1 ({selected.length}/3 môn đã chọn)
          </div>
          <div className="text-xs text-[#57534E]">
            Nhấn lại vào môn đang chọn để bỏ chọn
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {SCIENCE_SUBJECTS.map((sub) => {
            const active = selected.includes(sub.id);
            return (
              <button
                key={sub.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSubject(sub.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                  active
                    ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                    : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                }`}
              >
                {sub.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Preserved 3-Column Strategy Summary Cards */}
      {selected.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {SCIENCE_SUBJECTS.filter((s) => selected.includes(s.id)).map((s) => (
            <div
              key={s.id}
              className="rounded-xl bg-white border border-[#E6E2D8] p-3 space-y-1"
            >
              <div className="font-bold text-[#141413]">
                {s.name} · ~16–17 câu
              </div>
              <div className="text-[#047857] font-medium">20 phút gợi ý</div>
              <div className="text-[#57534E] leading-relaxed">{s.tip}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-[#E6E2D8] p-3 text-xs text-[#57534E]">
          Chưa có môn nào được chọn. Hãy chọn tối đa 3 môn phía trên để lập phân bổ 60 phút Tuyến B1.
        </div>
      )}

      {/* 3. Synchronized Natural Science 3D Lab OR 0-Natural-Science Edge Case */}
      {selectedNaturalSubjects.length === 0 ? (
        <div className="space-y-4">
          {!isPrint && (
            <div className="no-print print:hidden rounded-2xl bg-white border border-[#E9C6B8] p-4 sm:p-5">
              <div className="rounded-xl bg-[#FBF2EE] border border-[#E9C6B8] p-3.5 space-y-3">
                <p className="text-sm font-medium text-[#9A4326] leading-relaxed">
                  Hãy chọn ít nhất 1 môn Khoa học Tự nhiên (Vật lí, Hóa học hoặc Sinh học) để mở mô phỏng 3D tương tác.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => quickSelectNatural("li")}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#047857] bg-[#047857] text-white text-xs font-semibold hover:bg-[#065F46] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98]"
                  >
                    Chọn Vật lí
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectNatural("hoa")}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] text-[#141413] text-xs font-semibold hover:bg-[#F2EFE9] hover:border-[#047857]/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98]"
                  >
                    Chọn Hóa học
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectNatural("sinh")}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] text-[#141413] text-xs font-semibold hover:bg-[#F2EFE9] hover:border-[#047857]/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98]"
                  >
                    Chọn Sinh học
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl bg-white border border-[#E6E2D8] p-2">
            {fallback2D}
          </div>
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          {/* Natural Science 3D Lab Switcher Tabs */}
          {!isPrint && (
            <div className="no-print print:hidden flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Phòng thí nghiệm 3D Khoa học Tự nhiên"
              >
                {selectedNaturalSubjects.map((sub) => {
                  const isTabActive = activeLab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={isTabActive}
                      onClick={() => {
                        setActiveLab(sub.id);
                        setCameraPreset("iso");
                        setResetNonce((n) => n + 1);
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        isTabActive
                          ? "bg-[#141413] border-[#141413] text-[#FAF9F5] hover:bg-[#292524]"
                          : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                      }`}
                    >
                      Mô phỏng 3D · {sub.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3D Interactive Stage with Dual-Channel Print Fallback */}
          <Lesson3DStage
            title={currentMeta.stageTitle}
            ariaLabel={currentMeta.ariaLabel}
            isPrint={isPrint}
            fallback2D={fallback2D}
            cameraPresets={[
              { id: "iso", label: "Góc nhìn 3D" },
              { id: "front", label: "Chính diện" },
            ]}
            activePresetId={cameraPreset}
            onSelectPreset={(presetId) => {
              setCameraPreset(presetId);
              setResetNonce((n) => n + 1);
            }}
            onResetCamera={() => {
              setCameraPreset("iso");
              setResetNonce((n) => n + 1);
            }}
            legendItems={currentMeta.legend}
            statusBadge={statusBadge}
          >
            {({ isVisible, reducedMotion }) => (
              <ScienceLab3DScene
                activeLab={activeLab}
                velocity={velocity}
                molecule={molecule}
                selectedBasePair={selectedBasePair}
                onSelectBasePair={setSelectedBasePair}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
                cameraPreset={cameraPreset}
                resetNonce={resetNonce}
              />
            )}
          </Lesson3DStage>

          {/* Interactive Lab Parameter Controls (Hidden on ?print=1 & @media print) */}
          {!isPrint && (
            <div className="no-print print:hidden rounded-2xl bg-white border border-[#E6E2D8] p-3.5 sm:p-4 space-y-3">
              {activeLab === "li" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={velocitySliderId}
                      className="text-xs font-semibold text-[#141413]"
                    >
                      Biên độ vận tốc cực đại (m = 0,5 kg):{" "}
                      <span className="font-mono text-[#047857]">
                        {velocity} m/s ({speedKmh} km/h)
                      </span>
                    </label>
                    <div className="text-xs font-mono font-semibold text-[#9A4326]">
                      <MathText
                        text={`$W_{\\text{đ}} = \\dfrac{1}{2}mv^2 = ${vnNum(kineticJ, 1)}\\text{ J}$`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center min-h-[44px] gap-3">
                    <span className="text-xs font-mono text-[#57534E] shrink-0">
                      10 m/s
                    </span>
                    <input
                      id={velocitySliderId}
                      type="range"
                      min={10}
                      max={30}
                      step={1}
                      value={velocity}
                      aria-label="Biên độ vận tốc cực đại theo mét trên giây"
                      onChange={(e) => setVelocity(Number(e.target.value))}
                      className="w-full accent-[#047857] cursor-pointer"
                    />
                    <span className="text-xs font-mono text-[#57534E] shrink-0">
                      30 m/s
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      { v: 10, label: "10 m/s (36 km/h)" },
                      { v: 20, label: "20 m/s (72 km/h)" },
                      { v: 30, label: "30 m/s (108 km/h)" },
                    ].map((preset) => {
                      const active = velocity === preset.v;
                      return (
                        <button
                          key={preset.v}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setVelocity(preset.v)}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                            active
                              ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                              : "bg-[#FAF9F5] border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeLab === "hoa" && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#141413]">
                    Chọn phân tử để quan sát hình học không gian và góc liên kết
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["ch4", "h2o", "co2"] as const).map((molKey) => {
                      const active = molecule === molKey;
                      return (
                        <button
                          key={molKey}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setMolecule(molKey)}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                            active
                              ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                              : "bg-[#FAF9F5] border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                          }`}
                        >
                          {MOLECULE_INFO[molKey].label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] p-3 space-y-1">
                      <div className="font-semibold text-[#141413]">
                        Kiểu lai hóa &amp; Dạng hình học
                      </div>
                      <div className="text-[#047857] font-mono font-semibold">
                        {currentMol.hybridization} · {currentMol.geometry} ({currentMol.angle})
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] p-3 space-y-1">
                      <div className="font-semibold text-[#141413]">
                        Nhận xét độ phân cực
                      </div>
                      <div className="text-[#57534E] leading-relaxed">
                        {currentMol.polarity}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeLab === "sinh" && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#141413]">
                    Chọn cặp bazơ nitơ (hoặc nhấn trực tiếp vào bậc thang ADN 3D)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={selectedBasePair === "AT"}
                      onClick={() => setSelectedBasePair("AT")}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        selectedBasePair === "AT"
                          ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                          : "bg-[#FAF9F5] border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                      }`}
                    >
                      A–T · 2 liên kết hiđrô
                    </button>
                    <button
                      type="button"
                      aria-pressed={selectedBasePair === "GC"}
                      onClick={() => setSelectedBasePair("GC")}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C96442] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        selectedBasePair === "GC"
                          ? "bg-[#C96442] border-[#C96442] text-white hover:bg-[#9A4326]"
                          : "bg-[#FAF9F5] border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                      }`}
                    >
                      G–C · 3 liên kết hiđrô
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] p-3 space-y-1">
                      <div className="font-semibold text-[#141413]">
                        Quy tắc Chargaff (ADN mạch kép)
                      </div>
                      <div className="text-[#047857] font-semibold">
                        <MathText text="$A = T,\; G = C,\; A + G = T + C = 50\%$" />
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] p-3 space-y-1">
                      <div className="font-semibold text-[#141413]">
                        Tổng số liên kết hiđrô
                      </div>
                      <div className="text-[#9A4326] font-semibold">
                        <MathText text="$H = 2A + 3G = N + G$" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

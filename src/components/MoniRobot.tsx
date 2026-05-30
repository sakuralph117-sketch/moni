import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  Rect,
  Path,
  G,
  Defs,
  RadialGradient,
  Stop,
  Line,
} from 'react-native-svg';

type Props = {
  size?: number;
};

/**
 * Moniロボット — スクリーンショットのモックアップに近い3D風SVGキャラクター
 * ・白いヘルメット型ボディ
 * ・ピンクのヘッドフォン・ハート・アンテナ
 * ・黒いバイザー（笑顔の目）
 * ・手を振るポーズ
 */
export default function MoniRobot({ size = 140 }: Props) {
  const s = size / 140; // スケール係数

  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 140 154">
      <Defs>
        {/* ボディの立体感グラデーション */}
        <RadialGradient id="bodyGrad" cx="45%" cy="35%" r="60%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#E8E8E8" />
        </RadialGradient>
        {/* ヘルメットグラデーション */}
        <RadialGradient id="helmGrad" cx="40%" cy="30%" r="65%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#DCDCDC" />
        </RadialGradient>
        {/* バイザーグラデーション */}
        <RadialGradient id="visorGrad" cx="40%" cy="30%" r="70%">
          <Stop offset="0%" stopColor="#3A3A3A" />
          <Stop offset="100%" stopColor="#111111" />
        </RadialGradient>
      </Defs>

      {/* ─── アンテナ ─── */}
      <Line x1="70" y1="6" x2="70" y2="22" stroke="#FF6CAB" strokeWidth="3" strokeLinecap="round" />
      <Circle cx="70" cy="5" r="5" fill="#FF6CAB" />

      {/* ─── ヘルメット（頭部） ─── */}
      <Ellipse cx="70" cy="52" rx="36" ry="34" fill="url(#helmGrad)" />

      {/* ─── ヘッドフォン 左 ─── */}
      <Ellipse cx="36" cy="52" rx="7" ry="9" fill="#FF6CAB" />
      <Ellipse cx="36" cy="52" rx="4" ry="5.5" fill="#FF99C8" />

      {/* ─── ヘッドフォン 右 ─── */}
      <Ellipse cx="104" cy="52" rx="7" ry="9" fill="#FF6CAB" />
      <Ellipse cx="104" cy="52" rx="4" ry="5.5" fill="#FF99C8" />

      {/* ─── バイザー（黒い画面） ─── */}
      <Rect x="46" y="38" width="48" height="30" rx="12" fill="url(#visorGrad)" />

      {/* ─── 笑顔の目（バイザー内） ─── */}
      {/* 左目 */}
      <Path
        d="M57 56 Q60 52 63 56"
        stroke="#FF6CAB"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* 右目 */}
      <Path
        d="M77 56 Q80 52 83 56"
        stroke="#FF6CAB"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ─── 首 ─── */}
      <Rect x="62" y="84" width="16" height="8" rx="4" fill="#E0E0E0" />

      {/* ─── ボディ ─── */}
      <Rect x="38" y="90" width="64" height="50" rx="18" fill="url(#bodyGrad)" />

      {/* ─── ハートマーク ─── */}
      <Path
        d="M70 118 C70 118 58 110 58 103 C58 99 62 96 66 98 C68 99 70 101 70 101 C70 101 72 99 74 98 C78 96 82 99 82 103 C82 110 70 118 70 118 Z"
        fill="#FF6CAB"
      />

      {/* ─── 左腕（振っているポーズ） ─── */}
      <Rect
        x="16"
        y="88"
        width="14"
        height="34"
        rx="7"
        fill="#E8E8E8"
        transform="rotate(-20, 23, 105)"
      />
      {/* 左手 */}
      <Circle cx="15" cy="118" r="8" fill="#E8E8E8" />

      {/* ─── 右腕 ─── */}
      <Rect
        x="110"
        y="88"
        width="14"
        height="34"
        rx="7"
        fill="#E8E8E8"
        transform="rotate(10, 117, 105)"
      />
      {/* 右手 */}
      <Circle cx="126" cy="120" r="8" fill="#E8E8E8" />

      {/* ─── 左足 ─── */}
      <Rect x="48" y="136" width="18" height="14" rx="7" fill="#E0E0E0" />

      {/* ─── 右足 ─── */}
      <Rect x="74" y="136" width="18" height="14" rx="7" fill="#E0E0E0" />

      {/* ─── ボディのハイライト（立体感） ─── */}
      <Ellipse cx="58" cy="96" rx="8" ry="5" fill="rgba(255,255,255,0.6)" />
    </Svg>
  );
}

"use client";

import Snowfall from "react-snowfall";

export default function SnowfallEffect() {
  return (
    <Snowfall
      snowflakeCount={180}
      color="#ffffff"
      radius={[1.5, 5]}
      speed={[0.5, 2.2]}
      wind={[-0.35, 1.2]}
      opacity={[0.45, 1]}
      rotationSpeed={[-1, 1]}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        pointerEvents: "none",
      }}
    />
  );
}

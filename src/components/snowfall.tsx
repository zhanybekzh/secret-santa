"use client";

import Snowfall from "react-snowfall";

/**
 * Subtle ambient snow across the whole app — low density so it stays in the
 * background and never competes with content or forms.
 */
export function AppSnowfall() {
  return (
    <Snowfall
      snowflakeCount={40}
      radius={[0.6, 2]}
      speed={[0.4, 1]}
      wind={[-0.3, 0.3]}
      color="#c7d6cc"
      style={{ position: "fixed", zIndex: 0 }}
    />
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";

// Set only in the browser, after the first page. The server always renders the plain version.
let entered = false;

/** Each room fades up as the candles come back. The first page shows at once, with no wait. */
export default function RoomTemplate({ children }: { children: ReactNode }) {
  const [animate] = useState(() => entered);

  useEffect(() => {
    entered = true;
  }, []);

  return <div className={animate ? "room room-enter" : "room"}>{children}</div>;
}

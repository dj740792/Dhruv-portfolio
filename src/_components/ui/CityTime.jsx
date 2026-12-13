"use client";

import { useEffect, useState } from "react";

export default function CityTime() {
  const [time, setTime] = useState("");
  const [ampm, setAmpm] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).formatToParts(new Date());

      const hour = parts.find((p) => p.type === "hour")?.value;
      const minute = parts.find((p) => p.type === "minute")?.value;
      const period = parts.find((p) => p.type === "dayPeriod")?.value;

      setTime(`${hour}:${minute}`);
      setAmpm(period || "");
    };

    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="inline-flex items-center gap-2 text-xs tabular-nums text-neutral-500 sm:text-xs xl:text-sm">
      <span>New Delhi</span>
      <span className="inline-flex items-baseline gap-1">
        <span>{time || "--:--"}</span>
        {ampm && <span>{ampm}</span>}
      </span>
    </span>
  );
}
"use client";

import { useEffect } from "react";
import { fetchActivities, fetchEmissionFactors } from "@/lib/api";

export default function Home() {
  useEffect(() => {
    fetchActivities().then(console.log);
    fetchEmissionFactors().then(console.log);
  }, []);

  return <div>테스트 중 - 콘솔 확인</div>;
}

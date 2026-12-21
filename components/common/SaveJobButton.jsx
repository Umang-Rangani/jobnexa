"use client";

import { useState } from "react";

export default function SaveJobButton() {
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved((previous) => !previous);
  };

  return (
    <button
      type="button"
      onClick={handleSave}
      className={`mt-2 flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
        isSaved
          ? "border-primary bg-primary-light text-primary"
          : "border-border bg-background text-text hover:border-primary hover:text-primary"
      }`}
    >
      <span>{isSaved ? "♥" : "♡"}</span>
      {isSaved ? "Saved" : "Save Job"}
    </button>
  );
}

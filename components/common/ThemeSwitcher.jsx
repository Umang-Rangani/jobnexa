"use client";

import { useEffect, useState } from "react";

const themes = [
  { name: "Blue", value: "blue", color: "#2563eb" },
  { name: "Purple", value: "purple", color: "#7c3aed" },
  { name: "Green", value: "green", color: "#059669" },
];

export default function ThemeSwitcher() {
  const [selectedTheme, setSelectedTheme] = useState("blue");

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("jobnexa-theme");

    if (savedTheme && themes.some((theme) => theme.value === savedTheme)) {
      setSelectedTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  // Change theme
  const handleThemeChange = (theme) => {
    setSelectedTheme(theme);

    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("jobnexa-theme", theme);
  };

  return (
    <div className="flex items-center gap-3">
      {themes.map((theme) => (
        <button
          key={theme.value}
          type="button"
          title={`${theme.name} Theme`}
          aria-label={`Select ${theme.name} theme`}
          aria-pressed={selectedTheme === theme.value}
          onClick={() => handleThemeChange(theme.value)}
          className={`h-6 w-6 rounded-full border shadow-md transition-transform hover:scale-110 ${
            selectedTheme === theme.value
              ? "border-gray-900 scale-110"
              : "border-white"
          }`}
          style={{ backgroundColor: theme.color }}
        />
      ))}
    </div>
  );
}

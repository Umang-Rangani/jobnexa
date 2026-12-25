export default function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 mb-10">
      {/* Animated Icon */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Glow */}
        <div className="absolute inset-2 animate-pulse rounded-3xl bg-primary/20 blur-xl" />

        {/* 3D Icon Container */}
        <div className="loading-icon relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-xl shadow-primary/30">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M3 12h18" />
            <path d="M10 12v2h4v-2" />
          </svg>
        </div>

        {/* Orbit */}
        <div className="loading-orbit absolute inset-0 rounded-full border-2 border-dashed border-primary/30" />
      </div>

      {/* Message */}
      <div className="text-center">
        <p className="text-sm font-bold text-text">{message}</p>

        <p className="mt-1 text-xs text-text-muted">Please wait a moment...</p>

        {/* Animated Dots */}
        <div className="mt-3 flex justify-center gap-1">
          <span className="loading-dot h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="loading-dot h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="loading-dot h-1.5 w-1.5 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

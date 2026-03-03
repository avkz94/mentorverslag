export function DHLLogo({ className = "h-10" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 36"
      className={className}
      aria-label="DHL Logo"
    >
      <rect width="200" height="36" rx="4" fill="#D40511" />
      <g fill="#FFCC00">
        <path d="M18 8h14c3.5 0 6.2 1.2 6.2 5.5S35.5 19 32 19H25.5l-2.5 3.5h9c6 0 11-3 11-9S38 5 32 5H15.5L8 16h6.5L18 8z" />
        <path d="M8 20l-3 4.5h14L22 20H8z" />
        <path d="M25.5 20l-3 4.5h8L33.5 20h-8z" />

        <path d="M52 5h7v10h10V5h7v19.5h-7V18.5H59v6H52V5z" />

        <path d="M89 5h7v15.5h13v4H89V5z" />

        <path d="M122 8l-3.5 5h30l1.5-2h8l-4.5 6.5h-35L122 8z" />
        <path d="M116 20l-3 4.5h35l3-4.5h-35z" />
        <path d="M149 8l-1 1.5h8l4-4.5h-8L149 8z" />

        <path d="M160 12l-2 3h8l2-3h-8z" />
        <path d="M156 18l-2.5 3.5h8l2.5-3.5h-8z" />
        <path d="M152.5 23l-1 1.5h8l1-1.5h-8z" />
      </g>
    </svg>
  );
}

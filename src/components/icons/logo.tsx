import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>DermAssist AI Logo</title>
      <path d="M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z" />
      <path d="M12 17.5a6.42 6.42 0 0 0 4.5-1.74 6.53 6.53 0 0 0-9 .07 6.29 6.29 0 0 0 4.5 1.67Z" />
      <path d="M9 12c.5-3.5 5.5-3.5 5 0" />
    </svg>
  );
}

import type { ReactNode, SVGProps } from "react";

export type IconName = "snowflake" | "map-pin" | "heart" | "clock" | "truck" | "phone" | "headset" | "drumstick" | "fish" | "shrimp" | "sausage" | "beef" | "egg" | "check" | "home" | "book-open" | "receipt" | "plus-circle" | "chart" | "package" | "shopping-bag" | "archive" | "credit-card" | "layers" | "settings" | "star" | "arrow-left" | "log-out";

const paths: Record<IconName, ReactNode> = {
  snowflake: <><path d="M12 2v20M4.93 7l14.14 10M4.93 17 19.07 7M8 4l4 2 4-2M8 20l4-2 4 2M3 12l3-4 2 4-2 4-3-4ZM21 12l-3-4-2 4 2 4 3-4Z" /></>,
  "map-pin": <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z" /><circle cx="7.5" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" /></>,
  phone: <><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M10 17h4" /></>,
  headset: <><path d="M3 13v-2a9 9 0 0 1 18 0v2" /><path d="M3 13h4v7H5a2 2 0 0 1-2-2v-5ZM21 13h-4v7h2a2 2 0 0 0 2-2v-5Z" /></>,
  drumstick: <><path d="M15.5 4.5a5 5 0 0 0-7.1 7.1l4 4a5 5 0 0 0 7.1-7.1l-4-4Z" /><path d="m8.8 15.2-3.1 3.1m0 0-1.8-1.8m1.8 1.8-1.8 1.8" /></>,
  fish: <><path d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5Z" /><path d="m3 12-2-3v6l2-3ZM12 7l-2-3m2 13-2 3" /><circle cx="16" cy="11" r=".8" fill="currentColor" stroke="none" /></>,
  shrimp: <><path d="M20 7c-1 4-4 7-8 7-3 0-5-2-5-4s2-4 5-4c2 0 3 1 3 2s-1 2-3 2" /><path d="M7 10 4 8m3 5-3 2m7-7-1-3m5 5 3-2m-4 7 2 3" /></>,
  sausage: <><path d="M6 7c2-2 4-2 6 0l5 5c2 2 2 4 0 6s-4 2-6 0l-5-5c-2-2-2-4 0-6Z" /><path d="m7 8 2-2m8 12 2-2" /></>,
  beef: <><path d="M5 6c2-2 5-3 8-2l5 2c3 1 4 4 3 7l-2 5c-1 2-4 3-6 2l-7-3c-3-1-4-4-3-7l2-4Z" /><path d="M10 9c2-1 4 0 5 2s0 4-2 4-4-1-4-3 0-2 1-3Z" /></>,
  egg: <><path d="M12 3c-4 0-7 6-7 11a7 7 0 0 0 14 0c0-5-3-11-7-11Z" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z" /></>,
  "book-open": <><path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23V5.5ZM21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23V5.5Z" /></>,
  receipt: <><path d="M5 3 7 4.5 9 3l3 1.5L15 3l2 1.5L19 3v18l-2-1.5-2 1.5-3-1.5L9 21l-2-1.5L5 21V3Z" /><path d="M8 9h8M8 13h8M8 17h4" /></>,
  "plus-circle": <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  package: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
  "shopping-bag": <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
  archive: <><path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4" /></>,
  "credit-card": <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.2 1-1.4 2.4-1.5-.5a8 8 0 0 1-1.7 1l-.3 1.6h-2.8l-.3-1.6a8 8 0 0 1-1.7-1l-1.5.5-1.4-2.4 1.2-1a7 7 0 0 1 0-2l-1.2-1 1.4-2.4 1.5.5a8 8 0 0 1 1.7-1l.3-1.6h2.8l.3 1.6a8 8 0 0 1 1.7 1l1.5-.5 1.4 2.4-1.2 1a7 7 0 0 1 0 2Z" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  "arrow-left": <><path d="m12 19-7-7 7-7M5 12h14" /></>,
  "log-out": <><path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
};

export default function Icon({ name, size = 22, className, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return <svg
    aria-hidden="true"
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    focusable="false"
    {...props}
  >{paths[name]}</svg>;
}

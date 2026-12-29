import type { ReactNode, SVGProps } from "react";

export type IconName = "snowflake" | "map-pin" | "heart" | "clock" | "truck" | "phone" | "headset" | "drumstick" | "fish" | "shrimp" | "sausage" | "beef" | "egg";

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

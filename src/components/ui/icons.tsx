import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const iconBase: IconProps = {
  "aria-hidden": true,
  fill: "none",
  focusable: false,
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 1.7,
  viewBox: "0 0 48 48",
};

export function ArrowRightIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="M8 24h30M26 11l13 13-13 13" /></svg>;
}

export function ArrowLeftIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="M40 24H10m12 13L9 24l13-13" /></svg>;
}

export function FlowerIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M24 23c-7-2-9-8-5-11 3-2 6 1 5 6 1-5 5-8 8-5 3 4 0 9-6 10 6-1 11 2 9 6-2 4-7 3-10-2 3 5 2 10-2 10s-5-5-2-10c-3 5-8 6-10 2-2-4 3-7 9-6-6-1-9-6-6-9 3-3 7 0 8 6" />
      <circle cx="24" cy="24" r="3" />
    </svg>
  );
}

export function BasketIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="m8 21 4 19h24l4-19H8Zm6 0 10-12 10 12M18 25v10m6-10v10m6-10v10" /></svg>;
}

export function ShoppingCartIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="M5 8h4l3 22h21l4-16H10" /><circle cx="16" cy="38" r="2" /><circle cx="32" cy="38" r="2" /></svg>;
}

export function FarmIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="M7 39V19l17-10 17 10v20H7Zm10 0V26h14v13m-7-13v13M7 21l17-10 17 10" /><path d="M12 24h2m20 0h2" /></svg>;
}

export function HeartIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path d="M24 40 8 25C-1 15 11 5 20 13l4 4 4-4c9-8 21 2 12 12L24 40Z" /></svg>;
}

export function MessageIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M9 10h30v22H23L13 40v-8H9z" />
      <circle cx="17" cy="21" r="1.5" fill="currentColor" />
      <circle cx="24" cy="21" r="1.5" fill="currentColor" />
      <circle cx="31" cy="21" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function TomatoIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path fill="#d96b50" stroke="#a84432" d="M24 12c-3-3-8-3-11 0-5 1-8 6-8 13 0 10 8 17 19 17s19-7 19-17c0-7-3-12-8-13-3-3-8-3-11 0Z" /><path fill="#4d8752" stroke="#35653c" d="m24 13-5-8 8 5 9-4-5 8M23 13l-9-3 6 8 8-2 7 4-3-8" /></svg>;
}

export function CarrotIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path fill="#e58a42" stroke="#b65b2d" d="m10 15 26-4-5 22-10 12-6-15-5-15Z" /><path d="m15 19 13 14m-8-16 10 11m-14-2 8-2" /><path fill="#4d8752" stroke="#35653c" d="M21 13 17 4l8 6 3-9 3 10 9-6-6 10-9 2-5-4Z" /></svg>;
}

export function LeafIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path fill="#78a66a" stroke="#4d8051" d="M7 37C7 17 19 8 41 7 40 27 30 39 12 41" /><path d="M10 39 34 14m-15 17-1-11m9 4 10 1" /></svg>;
}

export function CornIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path fill="#e8c15d" stroke="#b48b32" d="M17 11c0-4 3-7 7-7s7 3 7 7v24c0 5-3 9-7 9s-7-4-7-9V11Z" /><path fill="#6c9b58" stroke="#477344" d="M17 16C8 23 9 34 17 42l5-13m9-13c9 7 8 18 0 26l-5-13" /><path d="M21 13v19m6-19v19m-6-14h6m-6 7h6m-6 7h6" /></svg>;
}

export function PepperIcon(props: IconProps) {
  return <svg {...iconBase} {...props}><path fill="#729e5d" stroke="#477344" d="M24 14c-3-5-2-9 1-12m-1 12c-7-6-16-2-17 8-1 12 6 20 17 20s18-8 17-20c-1-10-10-14-17-8Z" /><path d="M24 15c-5 5-5 15 0 24m0-24c5 5 5 15 0 24" /></svg>;
}

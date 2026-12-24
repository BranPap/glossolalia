/** A four-point gold sparkle, 2 × 2 and centred on 0, 0. */
export function Sparkle({ fill = "var(--citrine-pale)" }: { fill?: string }) {
  return <path d="M0-1Q.18-.18 1 0Q.18 .18 0 1Q-.18 .18-1 0Q-.18-.18 0-1Z" fill={fill} />;
}

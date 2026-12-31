import { cn } from "@/lib/utils";
import styles from "./Skeleton.module.css";

/**
 * Reusable loading placeholder with a subtle directional shimmer.
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-md bg-surface", styles.skeleton, className)}
      {...props}
    />
  );
}

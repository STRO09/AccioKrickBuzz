import { cn } from "@/lib/utils";

const TEAM_PALETTES = {
  IND: "bg-primary/15 text-primary border-primary/30",
  AUS: "bg-warning/15 text-warning border-warning/30",
  ENG: "bg-destructive/15 text-destructive border-destructive/30",
  SA: "bg-success/15 text-success border-success/30",
  NZ: "bg-foreground/10 text-foreground border-border",
  PAK: "bg-success/15 text-success border-success/30",
};

export function TeamCrest({ shortName = "TM", size = "md", className }) {
  const code = String(shortName).toUpperCase().slice(0, 3);
  const tone = TEAM_PALETTES[code] || "bg-surface text-foreground border-border";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border font-mono font-semibold tracking-tight",
        size === "sm" && "h-7 w-9 text-[11px]",
        size === "md" && "h-8 w-10 text-xs",
        size === "lg" && "h-10 w-12 text-sm",
        tone,
        className,
      )}
    >
      {code}
    </span>
  );
}

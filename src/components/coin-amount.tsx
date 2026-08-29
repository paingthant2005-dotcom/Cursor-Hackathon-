import { classNames } from "@/lib/utils";
import { CoinLogo } from "./coin-logo";

const text = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl",
} as const;

export function CoinAmount({
  value,
  size = "md",
  signed = false,
  showLabel = true,
  className,
}: {
  value: number;
  size?: "sm" | "md" | "lg";
  signed?: boolean;
  showLabel?: boolean;
  className?: string;
}) {
  const abs = Math.abs(value);
  const prefix = signed ? (value > 0 ? "+" : value < 0 ? "−" : "") : "";

  return (
    <span
      className={classNames(
        "inline-flex items-center gap-1.5 font-semibold tracking-tight text-[#7a5a18]",
        text[size],
        className,
      )}
    >
      <CoinLogo size={size} />
      <span>
        {prefix}
        {abs.toLocaleString("en-US")}
        {showLabel ? (
          <span className="ml-1 font-medium text-muted">Coins</span>
        ) : null}
      </span>
    </span>
  );
}

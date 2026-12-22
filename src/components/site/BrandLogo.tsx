import frameforgeLogo from "@/assets/frameforge-logo.png";

type BrandLogoProps = {
  size?: "sm" | "md";
  showText?: boolean;
};

export function BrandLogo({ size = "md", showText = true }: BrandLogoProps) {
  const iconSize = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src={frameforgeLogo}
        alt="FrameForge"
        className={`${iconSize} object-contain drop-shadow-[0_0_12px_rgba(225,29,72,0.45)]`}
      />
      {showText && (
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          FrameForge
        </span>
      )}
    </span>
  );
}

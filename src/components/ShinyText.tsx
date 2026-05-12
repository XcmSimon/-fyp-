import type { CSSProperties } from "react";

type ShinyTextProps = {
  text: string;
  disabled?: boolean;
  speed?: number;
  delay?: number;
  color?: string;
  shineColor?: string;
  spread?: number;
  yoyo?: boolean;
  pauseOnHover?: boolean;
  direction?: "left" | "right";
  className?: string;
};

export default function ShinyText({
  text,
  disabled = false,
  speed = 3.6,
  delay = 0.8,
  color = "#f6f1e8",
  shineColor = "#fff5f2",
  spread = 118,
  yoyo = false,
  pauseOnHover = false,
  direction = "left",
  className = "",
}: ShinyTextProps) {
  const style = {
    "--shiny-color": color,
    "--shiny-shine-color": shineColor,
    "--shiny-angle": `${spread}deg`,
    "--shiny-duration": `${speed + delay}s`,
    "--shiny-from": direction === "left" ? "150%" : "-50%",
    "--shiny-to": direction === "left" ? "-50%" : "150%",
    animationDirection: yoyo ? "alternate" : "normal",
  } as CSSProperties;

  return (
    <span
      className={[
        "shiny-text",
        disabled ? "shiny-text-disabled" : "",
        pauseOnHover ? "shiny-text-pause-on-hover" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {text}
    </span>
  );
}

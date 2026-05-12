type UnswWordmarkProps = {
  compact?: boolean;
  className?: string;
};

export default function UnswWordmark({ compact = false, className = "" }: UnswWordmarkProps) {
  return (
    <span
      className={[
        "inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/55 bg-transparent px-2 shadow-[0_12px_34px_rgba(0,0,0,0.3)]",
        compact ? "h-12 w-[150px]" : "h-14 w-[178px]",
        className,
      ].join(" ")}
      aria-label="UNSW Sydney logo"
    >
      <img
        src="assets/unsw-logo-white.png"
        alt="UNSW Sydney"
        className="block h-[88%] w-full object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.18)]"
        draggable={false}
      />
    </span>
  );
}

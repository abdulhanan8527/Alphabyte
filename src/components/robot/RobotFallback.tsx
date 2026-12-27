/**
 * Static, brand-matched stand-in shown when WebGL or the 3D chunk fails.
 *
 * Anchored to the right-hand visual half of the hero stage and kept
 * pointer-events-none so it can never sit on top of the headline, the
 * paragraph or the CTA (a centred version did exactly that on both desktop
 * and 390px). Hidden on phones, where the copy fills the stage.
 */
export default function RobotFallback() {
  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[45%] items-center justify-center opacity-45 sm:flex"
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 230" className="w-52 lg:w-72">
        {/* antenna */}
        <rect x="97" y="18" width="6" height="18" rx="3" fill="#23282a" />
        <circle cx="100" cy="14" r="6" fill="#55b900" />
        {/* head shell */}
        <rect x="52" y="34" width="96" height="82" rx="26" fill="#d9d6d1" />
        {/* curved visor */}
        <rect x="62" y="50" width="76" height="46" rx="22" fill="#0b0d0c" />
        {/* eyes */}
        <circle cx="84" cy="73" r="8" fill="#55b900" />
        <circle cx="116" cy="73" r="8" fill="#55b900" />
        {/* ear discs */}
        <circle cx="52" cy="75" r="9" fill="#a30d50" />
        <circle cx="148" cy="75" r="9" fill="#a30d50" />
        {/* neck */}
        <rect x="90" y="116" width="20" height="12" rx="5" fill="#23282a" />
        {/* torso */}
        <rect x="58" y="128" width="84" height="72" rx="22" fill="#d9d6d1" />
        <rect x="86" y="146" width="28" height="14" rx="6" fill="#55b900" opacity="0.85" />
        <rect x="70" y="176" width="60" height="6" rx="3" fill="#a30d50" opacity="0.8" />
        {/* shoulders */}
        <circle cx="56" cy="140" r="12" fill="#23282a" />
        <circle cx="144" cy="140" r="12" fill="#23282a" />
      </svg>
    </div>
  );
}

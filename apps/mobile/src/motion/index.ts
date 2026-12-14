/**
 * The motion and touch kit. One voice for how everything moves.
 * Full guide with examples: apps/mobile/docs/MOTION.md.
 *
 *   tokens     springs, dur, curves, stagger
 *   press      Press, usePressScale         press feedback (scale; haptic only if asked)
 *   enter      Enter, StaggerList, useEnter, presets, staggerDelay
 *   skeleton   Shimmer, SkeletonIn, Reveal  loading to content
 *   number     RollingNumber                digits roll into place
 *   progress   ProgressRing, ProgressFill, useFill
 *   burst      Burst, Confetti, Stamp       success moments
 *   tabbar     MotionTabBar, tabSceneOptions
 *   stack      useStackMotion, routeMotion   push, sheet, overlay, play per route
 *   continuity useFromRow, continuity     list row title glides into its page
 *   grow       growFrom, growOr, useGrowIn, GrowIn   a tapped card grows into the next screen
 *   refresh    useRefresh                   pull to refresh
 *   wins       useNewWins                   celebrate each win once
 *   swap       Swap                         keyed content swaps with no blank frame
 *   draw       DrawInk, pathLength          rough.js ink that draws itself on
 *   pixel      PixelBurst                   pixel fireworks for rare wins
 *   mask       MaskLine                     a line of type rising out of a mask
 *   tier       useMotionTier, scaled        low-end Android budget
 *   sprite     Sprite, sprites              small pixel animations (loader, tick, star, flame)
 *   celebrate  useCelebrate, momentBeats    one order for every win
 *   active     MotionActive, useMotionActive, useFirstActive   loops rest and fills wait while a screen is out of sight
 *   first-rows RowIn, makeRowClock          the first screenful of a virtual list rises in
 *   marks      ClosingRule, StampMark       the rule that ends in a lime square, the rubber stamp
 *   seen       Seen, TraceInk               a study figure draws itself the first time it is on screen
 *   wait       Wait, useSlow, PixelLoader   the brand wait for waits over a second (inline or stage)
 *
 * Rules: transform and opacity only; worklets on the UI thread; every part
 * checks Reduce Motion and keeps the meaning without the movement.
 */
export * from "./tokens";
export * from "./press";
export * from "./enter";
export * from "./skeleton";
export * from "./number";
export * from "./progress";
export * from "./burst";
export * from "./tabbar";
export * from "./stack";
export * from "./refresh";
export * from "./wins";
export * from "./swap";
export * from "./draw";
export * from "./pixel";
export * from "./mask";
export * from "./tier";
export * from "./sprite";
export * from "./celebrate";
export * from "./continuity";
export * from "./grow";
export * from "./active";
export * from "./first-rows";
export * from "./marks";
export * from "./seen";
export * from "./wait";

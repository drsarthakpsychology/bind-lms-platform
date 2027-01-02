/**
 * The homepage on a laptop: once the dark first screen has gone, the top gets
 * its white ground. And where the browser can not move things by the place of
 * the page alone, the same parts rise once as they come in. Nothing waits for
 * this script to be seen (the look: src/components/front/styles/home.ts).
 */
const door = document.querySelector(".h-door");
const top = document.querySelector(".s-top");
new IntersectionObserver(([x]) => top.classList.toggle("s-white", !x.isIntersecting), { rootMargin: "-73px 0px 0px" }).observe(door);

const RISE = ".h-short h2,.h-class h2,.h-studentsSay,.h-ways h2,.h-learn h2,.h-app>div,.h-callSay h2,.h-come h2,.h-patients li,.h-class .p-photo,.h-wall img,.h-ways .p-photo,.h-callSay .p-photo,.h-patients .p-photo,.h-come .p-photo";
if (!CSS.supports("animation-timeline:view()") && matchMedia("(prefers-reduced-motion:no-preference)").matches) {
  const coming = new IntersectionObserver((all) => {
    for (const { isIntersecting, target, boundingClientRect: at } of all) {
      if (!isIntersecting) continue;
      coming.unobserve(target);
      // Only what comes in from below; after a jump everything simply stands there.
      if (at.top > innerHeight * 0.7) target.animate?.([{ opacity: 0.4, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
    }
  }, { rootMargin: "0px 0px 16px" });
  document.querySelectorAll(RISE).forEach((x) => coming.observe(x));
}

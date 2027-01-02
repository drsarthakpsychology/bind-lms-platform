/**
 * The homepage on a laptop: once the dark first screen has gone, the top gets
 * its white ground. Nothing else waits for a script (the look:
 * src/components/front/styles/home.ts).
 */
const door = document.querySelector(".h-door");
const top = document.querySelector(".s-top");
new IntersectionObserver(([x]) => top.classList.toggle("s-white", !x.isIntersecting), { rootMargin: "-73px 0px 0px" }).observe(door);

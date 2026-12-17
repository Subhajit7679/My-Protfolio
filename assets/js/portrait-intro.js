// Original studio portrait, with pointer parallax and motion preferences.
(() => {
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const studio = document.querySelector(".studio");
const hoverPointer = matchMedia("(hover: hover) and (pointer: fine)");
let portraitFrame = 0;
function resetPortrait() {
  cancelAnimationFrame(portraitFrame);
  studio.style.removeProperty("--px");
  studio.style.removeProperty("--py");
}
studio.addEventListener("pointermove", event => {
  if (reducedMotion.matches || !hoverPointer.matches) return;
  cancelAnimationFrame(portraitFrame);
  portraitFrame = requestAnimationFrame(() => {
    const box = studio.getBoundingClientRect();
    studio.style.setProperty("--px", ((event.clientX - box.left) / box.width - .5) * 15 + "px");
    studio.style.setProperty("--py", ((event.clientY - box.top) / box.height - .5) * 9 + "px");
  });
});
studio.addEventListener("pointerleave", resetPortrait);
reducedMotion.addEventListener("change", resetPortrait);

})();

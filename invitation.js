const cover = document.getElementById("cover");
const inside = document.getElementById("invitation");
const openButton = document.getElementById("open");
const closeButton = document.getElementById("close");
const scrollCue = document.querySelector(".scroll-cue");
const continuous = window.matchMedia("(max-width: 800px), (max-width: 1024px) and (pointer: coarse)");
const timer = document.getElementById("timer");
const units = timer.querySelectorAll("strong");
const caption = document.getElementById("count-title");
const wedding = Date.parse("2027-01-10T11:15:00+05:30");
const weddingEnd = Date.parse("2027-01-10T11:55:00+05:30");
const reception = Date.parse("2027-01-11T17:00:00+05:30");
const receptionEnd = Date.parse("2027-01-11T21:00:00+05:30");

function updateCountdown(now = Date.now()) {
  let target = 0, title;
  if (now < wedding) {
    title = "Until the wedding";
    target = wedding;
  } else if (now < weddingEnd) {
    title = "The Muhurtham is underway";
  } else if (now < reception) {
    title = "Until the reception";
    target = reception;
  } else if (now < receptionEnd) {
    title = "The reception is underway";
  } else {
    title = "Thank you for celebrating with us";
  }
  if (caption.textContent !== title) caption.textContent = title;
  timer.hidden = !target;
  if (!target) return;
  const s = Math.ceil((target - now) / 1000);
  const values = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  units.forEach((node, i) => {
    const value = String(values[i]).padStart(2, "0");
    if (node.textContent !== value) {
      const previous = node.textContent;
      node.textContent = value;
      if (previous && node.animate && inside.classList.contains("shown") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        node.animate([{opacity:.62,transform:"translateY(-3px)"},{opacity:1,transform:"translateY(0)"}],{duration:310,easing:"ease-out"});
      }
    }
  });
}

let turning = false;
async function openCard() {
  if (turning || cover.hidden || continuous.matches) return;
  turning = true;
  const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches && !!cover.animate;
  const vertical = getComputedStyle(cover.querySelector(".cover-grid")).gridTemplateColumns.split(" ").length === 1;
  const leaves = [];
  if (animate) {
    const rect = cover.getBoundingClientRect();
    // Clip duplicate faces to their original halves so the artwork stays still at the fold.
    for (let side = 0; side < 2; side++) {
      const leaf = document.createElement("div");
      leaf.className = "leaf";
      leaf.inert = true;
      leaf.setAttribute("aria-hidden", "true");
      const face = cover.cloneNode(true);
      face.removeAttribute("id");
      face.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      Object.assign(face.style, {width: rect.width + "px", height: rect.height + "px", top: rect.top + "px"});
      leaf.append(face);
      leaf.style.clipPath = vertical
        ? (side ? "inset(49.97% 0 0)" : "inset(0 0 50%)")
        : (side ? "inset(0 0 0 49.97%)" : "inset(0 50% 0 0)");
      leaf.style.transformOrigin = vertical ? (side ? "center bottom" : "center top") : (side ? "right center" : "left center");
      document.body.append(leaf);
      leaves.push(leaf);
    }
  }
  cover.hidden = true;
  openButton.setAttribute("aria-expanded", "true");
  inside.classList.add("shown");
  revealDetails();
  if (animate) shower();
  window.scrollTo(0, 0);
  updateCountdown();
  if (animate) {
    document.body.classList.add("turning");
    const motion = leaves.map((leaf, i) => {
      const angle = (i ? 1 : -1) * (vertical ? -1 : 1);
      const rotate = vertical ? "rotateX" : "rotateY";
      const distance = 2.6 * Math.max(innerWidth, innerHeight);
      return leaf.animate([0, 42, 91].map((a, k) => ({
        transform: "perspective(" + distance + "px) " + rotate + "(" + angle*a + "deg)",
        filter: "brightness(" + [1, .95, .73][k] + ")",
        offset: [0, .52, 1][k]
      })), {duration: 1160, easing: "cubic-bezier(.55,.02,.18,1)", fill: "forwards"}).finished;
    });
    inside.animate([{opacity:.32,transform:"scale(.94)"},{opacity:1,transform:"scale(1)"}],
      {duration:1250,easing:"cubic-bezier(.25,.6,.25,1)"});
    await Promise.allSettled(motion);
    leaves.forEach(leaf => leaf.remove());
    document.body.classList.remove("turning");
  }
  document.getElementById("names").focus({preventScroll:true});
  turning = false;
  if (continuous.matches) syncLayout();
}
function showCover() {
  if (turning || !cover.hidden) return;
  inside.classList.remove("shown");
  revealObserver?.disconnect();
  field.querySelectorAll(".floating").forEach(p => p.remove());
  cover.hidden = false;
  openButton.setAttribute("aria-expanded", "false");
  window.scrollTo(0,0);
  openButton.focus({preventScroll:true});
}
openButton.addEventListener("click", openCard);
function scrollToSection(section, focusTarget) {
  focusTarget.focus({preventScroll:true});
  section.scrollIntoView({behavior: motionPreference.matches ? "instant" : "smooth", block:"start"});
}
scrollCue.addEventListener("click", () => scrollToSection(inside, document.getElementById("names")));
closeButton.addEventListener("click", () => {
  if (continuous.matches) scrollToSection(cover, scrollCue);
  else showCover();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") showCover(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateCountdown(); });
updateCountdown();
setInterval(() => { if (!document.hidden && inside.classList.contains("shown")) updateCountdown(); }, 1000);

// Keep the motion in the margins, clear of the couple and the invitation text.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const field = document.querySelector(".petal-field");
let revealObserver;
const revealItems = [...inside.querySelectorAll(".occasion, .countdown, .end-photo, .ending")];

function setPetals() {
  field.replaceChildren();
  if (motionPreference.matches) return;
  const positions = [4, 93, 8, 96, 6, 91, 3, 95, 7, 97];
  for (const [i, x] of positions.entries()) {
    const petal = document.createElement("span");
    petal.className = "fall";
    petal.append(document.createElement("i"));
    const seconds = 11 + (i * 7 % 9);
    const vars = {
      x: x + "%", w: (7 + i * 5 % 8) + "px",
      drift: (i % 2 ? -1 : 1) * (1.2 + i % 3) + "vw",
      duration: seconds + "s", delay: -(i * .387 % 1) * seconds + "s",
      flutter: 2.3 + (i % 4) * .51 + "s", alpha: .31 + (i % 5) * .085
    };
    for (const [key, value] of Object.entries(vars)) petal.style.setProperty("--" + key, value);
    field.append(petal);
  }
}

function revealDetails() {
  revealObserver?.disconnect();
  for (const item of revealItems) item.classList.remove("seen", "coming");
  if (!inside.classList.contains("shown") || motionPreference.matches || !("IntersectionObserver" in window)) return;
  const openedAt = performance.now();
  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      const initial = continuous.matches ? 0 : Math.max(0, 810 - (performance.now() - openedAt));
      const stagger = initial && el === revealItems[1] ? 125 : 0;
      el.style.setProperty("--lag", initial + stagger + "ms");
      el.classList.remove("coming");
      el.classList.add("seen");
      revealObserver.unobserve(el);
    }
  }, {threshold: .04});
  for (const el of revealItems) {
    el.classList.add("coming");
    revealObserver.observe(el);
  }
}

function shower() {
  if (motionPreference.matches || !field.animate) return;
  // A short, outward burst along the two sides when the cover unfolds.
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.className = "fall floating";
    p.append(document.createElement("i"));
    const sign = i % 2 ? 1 : -1;
    const x = sign > 0 ? 100 : 0;
    p.style.cssText = "--x:" + x + "%;--w:" + (9 + (i*5)%9) + "px;--alpha:.75;top:" + (i*13%48) + "%;animation:none";
    p.firstChild.style.animation = "none";
    field.append(p);
    const arc = 5 + i*7%13;
    p.animate([
      {transform:"translate(0,0) rotate(0deg)",opacity:0},
      {transform:"translate(" + (-sign*arc*.66) + "vw,-4vh) rotate(65deg)",opacity:.9,offset:.25},
      {transform:"translate(" + (-sign*arc) + "vw,12vh) rotate(182deg) rotateY(65deg)",opacity:.72,offset:.56},
      {transform:"translate(" + (-sign*arc*.67) + "vw,54vh) rotate(352deg) rotateY(168deg)",opacity:0}
    ],{delay:550+i*44,duration:2400+(i%4)*345,easing:"ease-in",fill:"both"}).finished.then(()=>p.remove(),()=>p.remove());
  }
}
// Keep the visible part of the invitation in place across orientation changes.
function syncLayout() {
  if (turning) return;
  const top = inside.getBoundingClientRect().top;
  const reading = inside.classList.contains("shown") && top < innerHeight / 2;
  const stacked = continuous.matches;
  document.documentElement.classList.toggle("continuous", stacked);
  cover.hidden = !stacked && reading;
  inside.classList.toggle("shown", stacked || reading);
  openButton.setAttribute("aria-expanded", String(cover.hidden));
  closeButton.textContent = stacked ? "Back to top" : "Back to cover";
  if (reading) window.scrollTo(0, inside.offsetTop - Math.min(0, top));
  else if (!stacked) window.scrollTo(0, 0);
  if (stacked || reading) updateCountdown();
  revealDetails();
}
setPetals();
syncLayout();
continuous.addEventListener?.("change", syncLayout);
motionPreference.addEventListener?.("change", () => {setPetals(); revealDetails()});

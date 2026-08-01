const page = document.getElementById("page");
const ladybug = document.getElementById("ladybug");
const threadLine = document.getElementById("threadLine");
const hint = document.getElementById("hint");

let x = 0;
let y = 0;
let homeX = 0;
let homeY = 0;
let vx = 0;
let vy = 0;
let dragging = false;
let returning = false;
let offsetX = 0;
let offsetY = 0;
let animationFrame = null;

const SPRING = 0.07;
const DAMPING = 0.82;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setHomePosition(resetCurrent = false) {
  const rect = page.getBoundingClientRect();
  homeX = rect.width / 2;
  homeY = Math.max(120, rect.height * 0.42);

  if (resetCurrent) {
    x = homeX;
    y = homeY;
  }
}

function render() {
  const pageRect = page.getBoundingClientRect();
  const size = ladybug.getBoundingClientRect().width || 90;
  const half = size / 2;

  x = clamp(x, half, pageRect.width - half);
  y = clamp(y, half, pageRect.height - half);

  ladybug.style.left = `${x - half}px`;
  ladybug.style.top = `${y - half}px`;

  threadLine.setAttribute("x1", String(pageRect.width / 2));
  threadLine.setAttribute("y1", "0");
  threadLine.setAttribute("x2", String(x));
  threadLine.setAttribute("y2", String(y));

  const angle = Math.atan2(x - pageRect.width / 2, y) * 180 / Math.PI;
  ladybug.style.transform = `rotate(${angle * 0.3}deg)`;
}

function cancelReturn() {
  returning = false;
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}

function returnHome() {
  cancelReturn();
  returning = true;

  function tick() {
    if (!returning || dragging) return;

    const dx = homeX - x;
    const dy = homeY - y;

    vx += dx * SPRING;
    vy += dy * SPRING;
    vx *= DAMPING;
    vy *= DAMPING;
    x += vx;
    y += vy;

    render();

    const settled =
      Math.abs(dx) < 0.4 &&
      Math.abs(dy) < 0.4 &&
      Math.abs(vx) < 0.4 &&
      Math.abs(vy) < 0.4;

    if (settled) {
      x = homeX;
      y = homeY;
      vx = 0;
      vy = 0;
      returning = false;
      render();
      return;
    }

    animationFrame = requestAnimationFrame(tick);
  }

  animationFrame = requestAnimationFrame(tick);
}

ladybug.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  cancelReturn();
  dragging = true;
  ladybug.setPointerCapture(event.pointerId);

  const rect = ladybug.getBoundingClientRect();
  offsetX = event.clientX - (rect.left + rect.width / 2);
  offsetY = event.clientY - (rect.top + rect.height / 2);

  vx = 0;
  vy = 0;
  hint.classList.add("is-hidden");
});

page.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  event.preventDefault();

  const pageRect = page.getBoundingClientRect();
  x = event.clientX - pageRect.left - offsetX;
  y = event.clientY - pageRect.top - offsetY;
  render();
});

function stopDragging(event) {
  if (!dragging) return;
  dragging = false;

  if (ladybug.hasPointerCapture(event.pointerId)) {
    ladybug.releasePointerCapture(event.pointerId);
  }

  returnHome();
}

page.addEventListener("pointerup", stopDragging);
page.addEventListener("pointercancel", stopDragging);

window.addEventListener("resize", () => {
  setHomePosition(!dragging && !returning);
  render();
});

setHomePosition(true);
render();

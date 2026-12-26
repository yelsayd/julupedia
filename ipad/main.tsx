import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import HomePage from "../app/page";
import ParentPage from "../app/parent/page";
import ReadPage from "../app/read/page";
import "../app/globals.css";
import "./native.css";
import { attachNative } from "../device/attach-native";
import { installDeviceRuntime } from "../device/install";
import { currentHref, startNavBus, subscribe } from "./nav-bus";

document.documentElement.classList.add("ios-app");

function Screen() {
  const [href, setHref] = useState(currentHref);
  useEffect(() => subscribe(() => setHref(currentHref())), []);
  const path = href.split("?")[0];
  if (path === "/parent") return <ParentPage />;
  if (path === "/read") return <ReadPage />;
  return <HomePage />;
}

async function boot() {
  await attachNative();
  installDeviceRuntime();
  startNavBus();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Screen />
    </StrictMode>,
  );
}

void boot();

let swipeStartX = 0;
let swipeStartY = 0;
let swipeTracking = false;

window.addEventListener(
  "touchstart",
  (event) => {
    const touch = event.changedTouches[0];
    swipeTracking = touch.clientX <= 28;
    swipeStartX = touch.clientX;
    swipeStartY = touch.clientY;
  },
  { passive: true },
);

window.addEventListener(
  "touchend",
  (event) => {
    if (!swipeTracking) return;
    swipeTracking = false;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStartX;
    const dy = Math.abs(touch.clientY - swipeStartY);
    if (dx < 72 || dy > 48) return;
    const back = document.querySelector<HTMLElement>(".ios-back");
    back?.click();
  },
  { passive: true },
);


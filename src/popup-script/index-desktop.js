import renderWidget from "./render-widget";
import "./index-desktop.css";

const start = () => {
  if (document.readyState !== "loading") renderWidget();
  else document.addEventListener("DOMContentLoaded", renderWidget, false);
};

start();

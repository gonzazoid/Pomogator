import renderWidget from "./render-widget";
import "./index-android.css";

const start = () => {
  if (document.readyState !== "loading") renderWidget();
  else document.addEventListener("DOMContentLoaded", renderWidget, false);
};

start();

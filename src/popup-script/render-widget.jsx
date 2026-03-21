import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "src/i18n/locales/en.json";
import getStore from "src/store";

import Widget from "./widget";

const resources = {
  en,
};

const renderWidget = async () => {
  console.log(resources);
  const store = await getStore();
  // TODO move i18n initialization into separate file
  i18n
    .use(initReactI18next)
    .use(LanguageDetector)
    .init({
      resources,
      // supportedLngs: [Object.keys(resources)],
      lng: "en",
      interpolation: {
        escapeValue: false,
      },
    });

  const widgetContainer = document.getElementById("root");
  const root = createRoot(widgetContainer);
  root.render(
    <Provider store={store}>
      <Widget />
    </Provider>,
  );
};

export default renderWidget;

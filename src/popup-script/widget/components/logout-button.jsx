import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";

const LogoutButton = () => {
  const { t } = useTranslation();
  const onClick = useCallback(async (e) => {
    e.preventDefault();
    await chrome.runtime.sendMessage({ cmd: "logout" });
  }, []);

  return (
    <button type="button" onClick={onClick}>{t("profileLogout")}</button>
  );
};

export default LogoutButton;

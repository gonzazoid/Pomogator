import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

const errorMessages = {
  400: "error400Message",
  500: "error500Message",
  passwordTooShort: "errorPasswordIsTooShort",
  passwordTooLong: "errorPasswordIsTooLong",
  publicNameNotUnique: "errorPublicNameNotUnique",
  emailNotUnique: "errorEmailNotUnique",
  telegramNotUnique: "errorTelegramNotUnique",
};

const ProfileUpdateError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default ProfileUpdateError;

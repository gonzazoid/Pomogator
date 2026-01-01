import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

// src/background-script/api/login.js
const errorMessages = {
  400: "error400Message",
  401: "error401Message",
  500: "error500Message",
  emptyLogin: "errorLoginIsEmpty",
  emptyPassword: "errorPasswordIsEmpty",
  loginTooShort: "errorLoginIsTooShort",
  loginTooLong: "errorLoginIsTooLong",
  passwordTooShort: "errorPasswordIsTooShort",
  passwordTooLong: "errorPasswordIsTooLong",
};

const LoginError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default LoginError;

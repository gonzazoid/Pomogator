import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

// src/background-script/api/signup.js
const errorMessages = {
  400: "error400Message",
  406: "error406Message",
  500: "error500Message",
  emptyLogin: "errorLoginIsEmpty",
  emptyPassword: "errorPasswordIsEmpty",
  loginTooShort: "errorLoginIsTooShort",
  loginTooLong: "errorLoginIsTooLong",
  passwordTooShort: "errorPasswordIsTooShort",
  passwordTooLong: "errorPasswordIsTooLong",
};

const SignupError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default SignupError;

import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

const errorMessages = {
  alreadyRegistered: "errorSessionNameNotUnique", // may be we don't need this
  emptyName: "errorSessionNameEmpty",
};

const CreateSessionError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default CreateSessionError;

import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

const errorMessages = {
  selfInvolved: "errorSelfInvolvedFundsMessage",
  emptyUser: "errorEmptyUserFundsMessage",
  emptyAmount: "errorEmptyAmountMessage",
  negativeValue: "errorNegativeValueMessage",
  notEnoughFunds: "errorNotEnoughFundsMessage",
  NaN: "errorNaNMessage",
};

const SendMoneyError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default SendMoneyError;

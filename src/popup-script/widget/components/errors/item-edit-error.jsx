import React from "react";
import { useTranslation } from "react-i18next";

import ErrorMessage from "./error-message";

const errorMessages = {
  400: "error400Message",
  500: "error500Message",
  titleIsEmpty: "errorTitleIsEmptyMessage",
  descriptionIsEmpty: "errorDescriptionIsEmptyMessage",
  priceIsEmpty: "errorPriceIsEmptyMessage",
};

const ItemEditError = ({ errorStatus }) => {
  const { t } = useTranslation();

  if (errorStatus === "") return null;

  const message = errorStatus in errorMessages ? t(errorMessages[errorStatus]) : t("errorUnknownErrorMessage");
  return <ErrorMessage>{message}</ErrorMessage>;
};

export default ItemEditError;

import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

const Container =
  styled.span`
    -webkit-font-smoothing: antialiased;
    font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: .8125rem;
    font-weight: 700;
    line-height: 1rem;
    color: green;
    margin-left: 5px;
  `;

const Balance = ({ amount }) => {
  const { t } = useTranslation();
  return (
    <Container>
      {t("balance", { count: amount ?? 0 })}
    </Container>
  );
};

export default Balance;

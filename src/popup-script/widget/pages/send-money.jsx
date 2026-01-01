import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import SendMoneyForm from "widget/components/send-money-form";
import P from "widget/components/p";

import Page from "./page";

const Margin = styled.div`
  margin-top: 40px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  font-family: sans-serif;
  font-size: 14px;
`;

const MoneyPage = () => {
  const { t } = useTranslation();
  return (
    <Page>
      <Margin />
      <P>{t("transferConditionsMessage1")}</P>
      <P>{t("transferConditionsMessage2")}</P>
      <Container>
        <SendMoneyForm />
      </Container>
    </Page>
  );
};

export default MoneyPage;

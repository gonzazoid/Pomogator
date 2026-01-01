import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import Balance from "./balance";

const defaultAccounts = {};

const Container = styled.div`
  justify-content: space-between;
  display: flex;
  flex-direction: row;
  margin: 3px;
  margin-right: 13px;
  margin-bottom: 10px;
`;

const Span = styled.span`
  -webkit-font-smoothing: antialiased;
  font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  font-weight: bold;
  color: gray;
`;

const FullBalance = ({ accounts = defaultAccounts }) => {
  const { t } = useTranslation();

  const {
    balance,
  } = accounts;

  return (
    <Container>
      <Span>
        {t("balanceWord")}: <Balance amount={balance} />
      </Span>
    </Container>
  );
};

export default FullBalance;

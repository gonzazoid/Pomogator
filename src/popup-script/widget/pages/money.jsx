import React, { useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import useAppState from "widget/hooks/use-app-state";

import FullBalance from "widget/components/accounts/full-balance";

import Page from "./page";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  font-family: sans-serif;
  font-size: 14px;
`;

const Button = styled.button`
  -webkit-font-smoothing: antialiased;
  height: 32px;
  width: 95% !important;
  font-size: 14px;
  font-weight: bold;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 2px;
  padding-right: 2px;
  margin: 5px;
  color: ${props => (props.disabled ? "#aaaaaa" : "white")};
  background-color: ${props => (props.disabled ? "transparent" : "#19AB27")};
`;

const ShowButton = ({ onClick, children, disabled }) => (
  <Button
    type="button"
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </Button>
);

const MoneyPage = () => {
  const { t } = useTranslation();
  const { profile } = useAppState(["profile"]);
  const navigate = useNavigate();

  const showSendMoney = useCallback((e) => {
    e.preventDefault();
    navigate("/sendMoney");
  }, [navigate]);

  const hasMoney = BigInt(profile?.accounts?.balance ?? 0) > 0n;

  return (
    <Page>
      <Container>
        <FullBalance accounts={profile?.accounts} />
        <ShowButton onClick={showSendMoney} disabled={!hasMoney}>
          {t("transferMoneyButton")}
        </ShowButton>
      </Container>
    </Page>
  );
};

export default MoneyPage;

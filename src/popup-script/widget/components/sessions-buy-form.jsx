import React, { useCallback, useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";

import SessionsBuyError from "./errors/sessions-buy-error";
import SuccessMessage from "./success-message";

const Form = styled.form`
  margin: 5px;
`;

const Input = styled.input`
  height: 20px;
  width: 270px;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const Button = styled.button`
  height: 20px;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
  color: ${props => (props.status === "" ? "white" : "")};
  background-color: ${props => (props.status === "" ? "rgb(25, 171, 39)" : "")};
  font-weight: ${props => (props.status === "" ? "bold" : "")};
`;

const SessionsBuyForm = ({ item }) => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const [count, setCount] = useState("");

  const [errorStatus, setErrorStatus] = useState("");
  const [success, setSuccess] = useState(null);

  const checkIfOk = useCallback(() => {
    try {
      if (!item.active) return "itemIsNotActive";
      if (!count) return "emptySessionsCount";

      if (BigInt(count) * BigInt(item.price) > BigInt(profile?.accounts?.balance ?? 0)) {
        return "notEnoughFunds";
      }
      if (BigInt(count) > BigInt(item.available)) {
        return "notEnoughSessions";
      }
    } catch {
      return "internalError";
    }
    return "";
  }, [
    count,
    item,
    profile,
  ]);

  const closeSuccessMessage = useCallback(() => {
    setSuccess(null);
  }, []);

  const onSubmit = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setSuccess(null);
    const status = checkIfOk();
    if (status !== "") {
      setErrorStatus(status);
      return;
    }

    const payload = {
      cmd: "buySessions",
      itemId: item.id,
      count,
    };
    const { error } = await chrome.runtime.sendMessage(payload);
    if (error) {
      setErrorStatus(error);
    } else {
      setCount("");
      setSuccess(true);
    }
  }, [
    item,
    count,
    checkIfOk,
  ]);

  const onCountChanged = useCallback((e) => {
    if (e.target.value !== "") {
      const isNumbersOnly = e.target.value.split("").every(char => "0123456789".includes(char));
      if (!isNumbersOnly) return;
    }
    setCount(e.target.value);
    setErrorStatus("");
  }, []);

  return (
    <Form onSubmit={onSubmit}>
      { errorStatus === "" ? null : <SessionsBuyError errorStatus={errorStatus} /> }
      { success ? <SuccessMessage onClick={closeSuccessMessage}>{t("sessionsPurchasingSuccessMessage", { count })}</SuccessMessage> : null }
      <Input
        onChange={onCountChanged}
        value={count}
        placeholder={t("sessionsNumberForPurchase")}
        disabled={!item.active}
      />
      <Button type="submit" status={checkIfOk()}>{t("sessionsBuy")}</Button>
    </Form>
  );
};

export default SessionsBuyForm;

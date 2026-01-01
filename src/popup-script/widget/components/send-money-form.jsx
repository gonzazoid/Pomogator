import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";

import SendMoneyError from "./errors/send-money-error";
import SuccessMessage from "./success-message";

import SelectUser from "./select-user";

const Form = styled.form`
  margin-top: 15px;
`;

const Fieldset = styled.fieldset`
  padding-top: 15px;
  border: solid 1px #bbbbbb;
`;

const Legend = styled.legend`
  font-size: 12px;
  color: #666666;
`;

const Button = styled.button`
  height: 24px;
  width: 95%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
  color: ${props => (props.status === "" ? "white" : "")};
  background-color: ${props => (props.status === "" ? "rgb(25, 171, 39)" : "")};
  font-weight: ${props => (props.status === "" ? "bold" : "")};
`;

const InputNumber = styled.input`
  height: 20px;
  width: 40%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const SendMoneyForm = () => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const [user, setUser] = useState(null);
  const [amount, setAmount] = useState("");

  const [errorStatus, setErrorStatus] = useState("");
  const [success, setSuccess] = useState(null);

  const onUserSelected = useCallback((event, newUser) => {
    setUser(newUser);
    setErrorStatus("");
    if (newUser !== null) {
      setSuccess(null);
    }
  }, []);

  const onInputChange = useCallback((event, newInputValue) => {
    if (newInputValue !== "") {
      setSuccess(null);
    }
    setErrorStatus("");
  }, []);

  const onAmountChanged = useCallback((e) => {
    setAmount(e.target.value);
    if (e.target.value !== "") {
      setSuccess(null);
    }
    setErrorStatus("");
  }, []);

  const closeSuccessMessage = useCallback(() => {
    setSuccess(null);
  }, []);

  const checkIfOk = useCallback(() => {
    if (!user) return "emptyUser";
    if (user.id === profile.id) return "selfInvolved";
    if (!amount) return "emptyAmount";
    let sum;
    try {
      sum = BigInt(amount);
    } catch (e) {
      return "NaN";
    }
    if (sum < 0n) return "negativeValue";
    if (BigInt(profile?.accounts?.balance ?? 0) < sum) {
      return "notEnoughFunds";
    }
    return "";
  }, [
    user,
    amount,
    profile,
  ]);

  const onSubmit = useCallback(async (evt) => {
    evt.preventDefault();

    setSuccess(null);
    const status = checkIfOk();
    if (status !== "") {
      setErrorStatus(status);
      return;
    }

    const payload = {
      cmd: "sendMoney",
      senderId: profile.id,
      senderAccount: "balance",
      receiverId: user.id,
      receiverAccount: "balance",
      amount,
    };
    const { error } = await chrome.runtime.sendMessage(payload);
    if (error) {
      setErrorStatus("internalError");
    } else {
      setUser(null);
      setAmount("");
      setSuccess(true);
    }
  }, [
    profile,
    checkIfOk,
    amount,
    user,
  ]);

  /* eslint-disable jsx-a11y/label-has-associated-control */
  return (
    <Form onSubmit={onSubmit}>
      <Fieldset>
        <Legend>{t("moneyTransfer")}</Legend>
        <SelectUser
          user={user}
          onInputChange={onInputChange}
          onChange={onUserSelected}
        />
        <div>
          <label htmlFor="amount">
            <InputNumber id="amount" onChange={onAmountChanged} value={amount} placeholder={t("transferAmount")} />
          </label>
        </div>
        <Button type="submit" status={checkIfOk()}>{t("transfer")}</Button>
      </Fieldset>
      { errorStatus === "" ? null : <SendMoneyError errorStatus={errorStatus} /> }
      { success ? <SuccessMessage onClick={closeSuccessMessage}>{t("transferSuccessMessage")}</SuccessMessage> : null }
    </Form>
  );
  /* eslint-enable jsx-a11y/label-has-associated-control */
};

export default SendMoneyForm;

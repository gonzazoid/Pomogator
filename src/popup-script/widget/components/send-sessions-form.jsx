import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";

import SendSessionsError from "./errors/send-sessions-error";
import SuccessMessage from "./success-message";

import SelectUser from "./select-user";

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

const SendSessionsForm = () => {
  const { t } = useTranslation();
  const {
    profile,
    selectedSessions,
    resetSelectedSessions,
    setSelectingMode,
  } = useAppState([
    "profile",
    "selectedSessions",
    "resetSelectedSessions",
    "setSelectingMode",
  ]);

  const [user, setUser] = useState(null);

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

  const closeSuccessMessage = useCallback(() => {
    setSuccess(null);
  }, []);

  const checkIfOk = useCallback(() => {
    if (!user) return "emptyUser";
    if (user.id === profile.id) return "selfInvolved";
    return "";
  }, [
    user,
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
      cmd: "sendSessions",
      to: user.id,
      sessionsIds: selectedSessions,
    };
    const { error } = await chrome.runtime.sendMessage(payload);
    if (error) {
      setErrorStatus("internalError");
    } else {
      setUser(null);
      setSuccess(true);
      resetSelectedSessions();
      setSelectingMode(false);
    }
  }, [
    checkIfOk,
    user,
    selectedSessions,
    resetSelectedSessions,
    setSelectingMode,
  ]);

  /* eslint-disable jsx-a11y/label-has-associated-control */
  return (
    <form onSubmit={onSubmit}>
      <Fieldset>
        <Legend>{t("sessionsTransfer")}</Legend>
        <SelectUser
          user={user}
          onInputChange={onInputChange}
          onChange={onUserSelected}
        />
        <Button type="submit" status={checkIfOk()}>{t("sessionsTransferButton")}</Button>
      </Fieldset>
      { errorStatus === "" ? null : <SendSessionsError errorStatus={errorStatus} /> }
      { success ? (
        <SuccessMessage onClick={closeSuccessMessage}>
          { t("sessionsTransferSuccessMessage", { count: selectedSessions.length }) }
        </SuccessMessage>
      ) : null }
    </form>
  );
  /* eslint-enable jsx-a11y/label-has-associated-control */
};

export default SendSessionsForm;

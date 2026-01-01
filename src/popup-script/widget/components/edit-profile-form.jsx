import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";

import ProfileUpdateError from "./errors/profile-update-error";
import SuccessMessage from "./success-message";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: left;
  -webkit-font-smoothing: antialiased;
  font-family: sans-serif;
  font-size: 14px;
  margin-top: 10px;
}
`;

const Fieldset = styled.fieldset`
  padding-top: 15px;
  border: solid 1px #bbbbbb;
`;

const Legend = styled.legend`
  font-size: 12px;
  color: #666666;
`;

const Input = styled.input`
  height: 20px;
  width: 200px;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const InputContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  width: 380px;
  min-width: 380px;
`;

const Button = styled.button`
  box-sizing: initial;
  height: 24px;
  width: 386px;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  margin: 7px 3px 3px 3px;
  color: ${props => (props.disabled ? "#aaaaaa" : "white")};
  background-color: ${props => (props.disabled ? "transparent" : "red")};
`;

const CancelButton = styled.button`
  box-sizing: initial;
  height: 24px;
  width: 386px;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  margin: 3px;
  color: ${props => (props.disabled ? "#aaaaaa" : "white")};
  background-color: ${props => (props.disabled ? "transparent" : "#19AB27")};
`;

const clean = str => (str ? str.trim() : "");

const EditProfileForm = () => {
  const { t } = useTranslation();

  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const [errorStatus, setErrorStatus] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [password, setPassword] = useState("");
  const [publicName, setPublicName] = useState(profile?.publicName ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [telegram, setTelegram] = useState(profile?.telegram ?? "");

  const onPasswordChanged = useCallback((e) => {
    setErrorStatus("");
    setPassword(e.target.value);
  }, []);
  const onPublicNameChanged = useCallback((e) => {
    if (errorStatus && !["passwordTooShort", "passwordTooLong"].includes(errorStatus)) {
      setErrorStatus("");
    }
    setSuccessMessage("");
    setPublicName(e.target.value);
  }, [errorStatus]);
  const onEmailChanged = useCallback((e) => {
    if (errorStatus && !["passwordTooShort", "passwordTooLong"].includes(errorStatus)) {
      setErrorStatus("");
    }
    setSuccessMessage("");
    setEmail(e.target.value);
  }, [errorStatus]);

  const onTelegramChanged = useCallback((e) => {
    if (errorStatus && !["passwordTooShort", "passwordTooLong"].includes(errorStatus)) {
      setErrorStatus("");
    }
    setSuccessMessage("");
    setTelegram(e.target.value);
  }, [errorStatus]);

  const passwordWasChanged = (
    clean(password) !== ""
  );
  const dataWereChanged = (
    (clean(publicName) !== clean(profile.publicName)) ||
    (clean(email) !== clean(profile.email)) ||
    (clean(telegram) !== clean(profile.telegram))
  );

  const notChanged = (
    !passwordWasChanged &&
    !dataWereChanged
  );

  const onSubmit = useCallback(async (e) => {
    e.preventDefault();
    const passwordToCommit = clean(password);
    if (passwordToCommit) {
      if (passwordToCommit.length < 6) {
        setErrorStatus("passwordTooShort");
        return;
      }
      if (passwordToCommit.length > 64) {
        setErrorStatus("passwordTooLong");
        return;
      }
    }

    const payload = {
      cmd: "updateProfile",
      update: {
        publicName: clean(publicName),
        email: clean(email),
        telegram: clean(telegram),
      },
    };

    if (passwordToCommit) {
      payload.update.password = passwordToCommit;
    }

    const { error } = await chrome.runtime.sendMessage(payload);
    if (error) {
      setErrorStatus(error);
      return;
    }

    if (passwordWasChanged && !dataWereChanged) {
      setSuccessMessage(t("profilePasswordChanged"));
    }
    if (!passwordWasChanged && dataWereChanged) {
      setSuccessMessage(t("profileDataUpdated"));
    }
    if (passwordWasChanged && dataWereChanged) {
      setSuccessMessage(t("profilePasswordAndDataUpdated"));
    }

    setPassword("");
  }, [
    t,
    password,
    publicName,
    email,
    telegram,
    passwordWasChanged,
    dataWereChanged,
  ]);

  const onReset = useCallback((e) => {
    e.preventDefault();
    setPassword("");
    setPublicName(profile?.publicName ?? "");
    setEmail(profile?.email ?? "");
    setTelegram(profile?.telegram ?? "");
  }, [profile]);

  const closeSuccessMessage = useCallback(() => {
    setSuccessMessage("");
  }, []);

  return (
    <>
      <Form onSubmit={onSubmit}>
        <Fieldset>
          <InputContainer>{t("profilePassword")} <Input onChange={onPasswordChanged} value={password} /></InputContainer>
          <InputContainer><span>{t("profileNameTitle")}</span><Input onChange={onPublicNameChanged} value={publicName} /></InputContainer>
        </Fieldset>
        <Fieldset>
          <Legend>{t("profileContactsTitle")}</Legend>
          <InputContainer>{t("profileEmail")} <Input onChange={onEmailChanged} value={email} /></InputContainer>
          <InputContainer>{t("profileTelegram")} <Input onChange={onTelegramChanged} value={telegram} /></InputContainer>
        </Fieldset>

        <Button type="submit" disabled={notChanged}>{t("profileSaveChanges")}</Button>
        <CancelButton type="button" onClick={onReset} disabled={notChanged}>{t("profileCancel")}</CancelButton>
      </Form>
      { errorStatus === "" ? null : <ProfileUpdateError errorStatus={errorStatus} /> }
      { successMessage ? <SuccessMessage onClick={closeSuccessMessage}>{successMessage}</SuccessMessage> : null }
    </>
  );
};

export default EditProfileForm;

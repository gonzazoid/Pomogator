import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import SignupError from "widget/components/errors/signup-error";
import Logo from "widget/components/logo";
import P from "widget/components/p";

import Page from "./page";
import Input from "./components/login-input";
import Button from "./components/login-button";

/* eslint-disable-next-line no-undef */
// const platform = PLATFORM; // DefinePlugin

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
}
`;

const SignupForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [errorStatus, setErrorStatus] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const onChangeLogin = useCallback((e) => {
    setLogin(e.target.value);
    setErrorStatus("");
  }, []);
  const onChangePassword = useCallback((e) => {
    setPassword(e.target.value);
    setErrorStatus("");
  }, []);
  const onSubmit = useCallback(async (e) => {
    e.preventDefault();

    const _login = login.trim();
    const _password = password.trim();

    if (_login.length === 0) {
      setErrorStatus("emptyLogin");
      return;
    }
    if (_password.length === 0) {
      setErrorStatus("emptyPassword");
      return;
    }
    if (_login.length < 4) {
      setErrorStatus("loginTooShort");
      return;
    }
    if (_login.length > 64) {
      setErrorStatus("loginTooLong");
      return;
    }
    if (_password.length < 6) {
      setErrorStatus("passwordTooShort");
      return;
    }
    if (_password.length > 64) {
      setErrorStatus("passwordTooLong");
      return;
    }
    const { error } = await chrome.runtime.sendMessage({ cmd: "signUp", login: _login, password: _password });
    if (!error) navigate(-1);
    else setErrorStatus(error);
  }, [login, password, navigate]);

  /* eslint-disable max-len */
  return (
    <>
      <Form onSubmit={onSubmit}>
        <Input
          type="text"
          onChange={onChangeLogin}
          value={login}
          placeholder={t("loginPlaceholder")}
        />
        <Input
          type="password"
          onChange={onChangePassword}
          value={password}
          placeholder={t("passwordPlaceholder")}
        />
        <Button type="submit">{t("signup")}</Button>
      </Form>
      { errorStatus === "" ? null : <SignupError errorStatus={errorStatus} /> }
      <div>
        <P>{t("signupConditionsMessage1")}</P>
        <P>{t("signupConditionsMessage2")}</P>
        <P>{t("signupConditionsMessage3")}</P>
      </div>
    </>
  );
  /* eslint-enable max-len */
};

const SignupPage = () => (
  <>
    <Logo src="icon64.png" />
    <Page>
      <SignupForm />
    </Page>
  </>
);
export default SignupPage;

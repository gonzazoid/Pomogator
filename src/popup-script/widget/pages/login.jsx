import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import LoginError from "widget/components/errors/login-error";
import Logo from "widget/components/logo";
import Input from "./components/login-input";
import Button from "./components/login-button";

import Page from "./page";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
}
`;

const LoginForm = () => {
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

    const { error } = await chrome.runtime.sendMessage({ cmd: "login", login: _login, password: _password });

    if (!error) navigate("/");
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
        <Button type="submit">{t("loginButton")}</Button>
      </Form>
      { errorStatus === "" ? null : <LoginError errorStatus={errorStatus} /> }
    </>
  );
  /* eslint-enable max-len */
};

const LoginPage = () => (
  <>
    <Logo src="icon64.png" />
    <Page>
      <LoginForm />
    </Page>
  </>
);

export default LoginPage;

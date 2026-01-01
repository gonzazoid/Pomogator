import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import CreateSessionError from "./errors/session-create-error";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const Input = platform === "desktop" ?
  styled.input`
    width: 45%;
    height: 20px;
    font-size: 14px;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    margin: 3px;
  ` :
  styled.input`
    width: 45%;
    height: 3.1rem;
    font-size: 2rem;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    margin: 3px;
  `;

const Button = platform === "desktop" ?
  styled.button`
    -webkit-font-smoothing: antialiased;
    width: 45%;
    height: 24px;
    font-size: 14px;
    font-weight: bold;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    padding-right: 2px;
    margin: 3px;
    background-color: #19AB27;
    color: white;
  ` :
  styled.button`
    -webkit-font-smoothing: antialiased;
    width: 45%;
    height: 3.1rem;
    font-size: 2rem;
    font-weight: bold;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    padding-right: 2px;
    margin: 3px;
    background-color: #19AB27;
    color: white;
  `;

const CreateNewSessionForm = () => {
  const { t } = useTranslation();
  const [sessionName, setSessionName] = useState("");
  const [errorStatus, setErrorStatus] = useState("");
  const onChange = useCallback((e) => {
    setSessionName(e.target.value);
    setErrorStatus("");
  }, []);
  const onSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (sessionName.trim() === "") {
      setErrorStatus("emptyName");
      return;
    }
    await chrome.runtime.sendMessage({ cmd: "createSession", sessionName }); // TODO error handling
    setSessionName("");
  }, [sessionName]);

  return (
    <>
      <CreateSessionError errorStatus={errorStatus} />
      <form onSubmit={onSubmit}>
        <Input onChange={onChange} value={sessionName} placeholder={t("enterSessionName")} />
        <Button type="submit">{t("createNewSession")}</Button>
      </form>
    </>
  );
};

export default CreateNewSessionForm;

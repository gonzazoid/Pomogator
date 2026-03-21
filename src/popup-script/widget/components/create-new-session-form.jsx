import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import CreateSessionError from "./errors/session-create-error";

const Input =
  styled.input`
    height: 1.4rem;
    font-size: 0.7rem;
    border-radius: 3px;
    border: 1px solid grey;
    margin: 3px;
  `;

const Button =
  styled.button`
    -webkit-font-smoothing: antialiased;
    height: 1.4rem;
    font-size: 0.7rem;
    font-weight: bold;
    border-radius: 3px;
    border: 1px solid grey;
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

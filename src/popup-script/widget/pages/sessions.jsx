import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import DoneAllIcon from "@mui/icons-material/DoneAll";

import useAppState from "widget/hooks/use-app-state";

import CreateNewSessionForm from "widget/components/create-new-session-form";
import SessionsView from "widget/components/sessions-view";
import CurrentSessionMenu from "widget/components/sessions/menu/current-session-menu";
import SelectedSessionsMenu from "widget/components/sessions/menu/selected-sessions-menu";
import P from "widget/components/p";

import Page from "./page";

/* eslint-disable-next-line no-undef */
const Input =
  styled.input`
    height: 20px;
    width: 95%;
    font-size: 14px;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    margin: 3px;
  `;

const Button = styled.button`
  cursor: pointer;
  border: none;
  padding: 0px;
  padding-block: 0px;
  padding-inline: 0px;
`;

const SelectSessionsButton = () => {
  const {
    selectingMode,
    setSelectingMode,
    resetSelectedSessions,
  } = useAppState([
    "selectingMode",
    "setSelectingMode",
    "resetSelectedSessions",
  ]);
  const onClick = useCallback((e) => {
    e.preventDefault();
    if (selectingMode) {
      resetSelectedSessions();
    }
    setSelectingMode(!selectingMode);
  }, [
    resetSelectedSessions,
    selectingMode,
    setSelectingMode,
  ]);

  return (
    <>
      <Button onClick={onClick}>
        <DoneAllIcon
          sx={{
            width: "16px",
            height: "16px",
            color: selectingMode ? "#19AB27" : "#6F7577",
          }}
        />
      </Button>
      <SelectedSessionsMenu />
    </>
  );
};

const Header =
  styled.div`
    width: 100%;
    display: flex;
    justify-content: space-between;
  `;

const ToolbarContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: end;
`;

const SessionsToolBar = () => (
  <ToolbarContainer>
    <SelectSessionsButton />
  </ToolbarContainer>
);

const SessionsPage = () => {
  const { t } = useTranslation();
  const {
    currentSession,
    sessions,
    on,
  } = useAppState([
    "currentSession",
    "sessions",
    "on",
  ]);

  const [inputValue, setInputValue] = useState("");

  const _onInputChange = useCallback((e) => {
    setInputValue(e.target.value);
  }, []);

  const title = sessions?.[currentSession] ? sessions[currentSession].title : "";
  const list = sessions ? Object.values(sessions) : [];
  const filteredList = (
    list
      .filter(session => session)
      .filter(session => (inputValue ? session.title.toLowerCase().includes(inputValue.toLowerCase()) : session))
  );

  return (
    <Page>
      <Header>{t("sessionsCurrentSession")}: {title} <CurrentSessionMenu /></Header>
      <hr />
      {
        on ? (
          <>
            {
              list.length ? (
                <>
                  <SessionsToolBar />
                  <Input
                    placeholder={t("sessionsSearchPlaceholder")}
                    onChange={_onInputChange}
                  />
                  <SessionsView sessions={filteredList} />
                </>
              ) : (
                <P>
                  {t("sessionsEmptyListMessage")}
                </P>
              )
            }
            <CreateNewSessionForm />
          </>
        ) : <P>{t("sessionsToStartMessage")}</P>
      }
    </Page>
  );
};

export default SessionsPage;

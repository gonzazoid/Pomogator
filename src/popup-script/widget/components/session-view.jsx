import React, { useCallback } from "react";
import styled from "styled-components";

import useAppState from "widget/hooks/use-app-state";
import useTouched from "widget/hooks/use-touched";

import SessionMenu from "./sessions/menu/single-session-menu";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin

const Row = platform === "desktop" ?
  styled.tr`
    height: 20px;
    cursor: pointer;
  ` :
  styled.tr`
    height: 3.2rem;
    cursor: pointer;
  `;

const Cell = styled.td`
  vertical-align: middle;
  position: relative;
  white-space: nowrap;
  font-size: 14px;
  color: ${props => props.color || "black"};
`;

const SessionContainer = styled.div`
  background-color: ${props => (props.selected ? "#cccccc" : (props.touched ? "transparent" : "white"))};
  border: 1px solid #BBCDD6;
  border-radius: 5px;
  width: 100%;
`;

const SessionHeader = platform === "desktop" ?
  styled.div`
    margin-left: 5px;
    font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: .8125rem;
    font-weight: 500;
    line-height: 1.5rem;
    color: #6F7577;
    &:hover {
      color: #548EAA;
    }
  ` :
  styled.div`
    margin-left: 5px;
    font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: 3rem;
    font-weight: 500;
    line-height: 3.1rem;
    color: #6F7577;
    &:hover {
      color: #548EAA;
    }
  `;

const Session = ({ session, selected }) => {
  const touched = useTouched(session.id);

  return (
    <SessionContainer selected={selected} touched={touched}>
      <SessionHeader>{session.title}</SessionHeader>
    </SessionContainer>
  );
};

const Checkbox = styled.input`
  accent-color: #19AB27;
`;

const SessionCheckbox = ({ sessionId }) => {
  const {
    isSelectedSession,
    removeFromSelectedSessions,
    addToSelectedSessions,
  } = useAppState([
    "isSelectedSession",
    "removeFromSelectedSessions",
    "addToSelectedSessions",
  ]);
  const isSelected = isSelectedSession(sessionId);
  const onClick = useCallback(() => {
    if (isSelected) {
      removeFromSelectedSessions(sessionId);
    } else {
      addToSelectedSessions(sessionId);
    }
  }, [
    sessionId,
    isSelected,
    removeFromSelectedSessions,
    addToSelectedSessions,
  ]);
  return (
    <Checkbox
      type="checkbox"
      checked={isSelected}
      onClick={onClick}
    />
  );
};

export default ({ session, selected }) => {
  const {
    currentSession,
    selectingMode,
  } = useAppState([
    "currentSession",
    "selectingMode",
  ]);

  const onClick = useCallback(async (e) => {
    e.preventDefault();
    if (currentSession === session.id) return;
    await chrome.runtime.sendMessage({ cmd: "switchSession", sessionId: session.id });
  }, [currentSession, session]);

  return (
    <Row>
      <Cell onClick={onClick}><Session selected={selected} session={session} /></Cell>
      <Cell width="24px">
        { selectingMode ? <SessionCheckbox sessionId={session.id} /> : <SessionMenu session={session} /> }
      </Cell>
    </Row>
  );
};

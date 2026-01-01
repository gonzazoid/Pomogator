import React from "react";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";

import SessionsMenu from "./sessions-menu";

import MoveToItem from "./items/move-to-item";
import SendSessions from "./items/send-sessions";
import ChangeTouchedStatus from "./items/change-touched-status";
import Delete from "./items/delete";

const SelectedSessionsMenu = () => {
  const { t } = useTranslation();
  const {
    selectedSessions,
  } = useAppState([
    "selectedSessions",
  ]);
  /* eslint-disable react/jsx-boolean-value */
  return (
    <SessionsMenu>
      <MoveToItem sessionsIds={selectedSessions}>
        { t("itemsMoveToItem") }
      </MoveToItem>
      <Delete sessionsIds={selectedSessions}>{ t("sessionsDeleteSessions") }</Delete>
      <ChangeTouchedStatus
        sessionsIds={selectedSessions}
        touched={false}
      >
        { t("sessionsMarkAsUnread") }
      </ChangeTouchedStatus>
      <ChangeTouchedStatus
        sessionsIds={selectedSessions}
        touched={true}
      >
        { t("sessionsMarkAsRead") }
      </ChangeTouchedStatus>
      <SendSessions
        sessionsIds={selectedSessions}
      >
        { t("sesionsTransferSessionsToAnotherUser") }
      </SendSessions>
    </SessionsMenu>
  );
  /* eslint-enable react/jsx-boolean-value */
};

export default SelectedSessionsMenu;

import React from "react";
import { useTranslation } from "react-i18next";

import useAppState from "widget/hooks/use-app-state";
import useTouched from "widget/hooks/use-touched";

import SessionsMenu from "./sessions-menu";

import MoveToItem from "./items/move-to-item";
import SendSessions from "./items/send-sessions";
import Close from "./items/close";
import SaveAndClose from "./items/save-and-close";
import ChangeTouchedStatus from "./items/change-touched-status";
import Delete from "./items/delete";
import Export from "./items/export";

const CurrentSessionMenu = () => {
  const { t } = useTranslation();
  const {
    sessions,
    currentSession,
  } = useAppState([
    "sessions",
    "currentSession",
  ]);

  const session = sessions?.[currentSession];
  const touched = useTouched(session?.id);

  if (!session) return null;

  return (
    <SessionsMenu>
      <SaveAndClose>{ t("sessionsSaveAndCloseSession") }</SaveAndClose>
      <Close>{ t("sessionsCloseSessionWithoutSaving") }</Close>
      <ChangeTouchedStatus
        sessionsIds={[session.id]}
        touched={!touched}
      >
        { t(touched ? "sessionsMarkAsUnread" : "sessionsMarkAsRead") }
      </ChangeTouchedStatus>
      <MoveToItem sessionsIds={[session.id]}>
        {t(session.itemId ? "itemsMoveToItem" : "itemsAddToItem") }
      </MoveToItem>
      <SendSessions
        sessionsIds={[session.id]}
      >
        { t("sesionsTransferSessionToAnotherUser") }
      </SendSessions>
      <Delete sessionsIds={[session.id]}>{t("sessionsDeleteSession")}</Delete>
      <Export sessionsIds={[session.id]}>{t("sessionsExportSession")}</Export>
    </SessionsMenu>
  );
};

export default CurrentSessionMenu;

import React from "react";
import { useTranslation } from "react-i18next";

import useTouched from "widget/hooks/use-touched";

import SessionsMenu from "./sessions-menu";

import MoveToItem from "./items/move-to-item";
import SendSessions from "./items/send-sessions";
import ChangeTouchedStatus from "./items/change-touched-status";
import Delete from "./items/delete";
import Export from "./items/export";

const SessionMenu = ({ session }) => {
  const { t } = useTranslation();
  const touched = useTouched(session.id);

  return (
    <SessionsMenu>
      <MoveToItem sessionsIds={[session.id]}>
        {t(session.itemId ? "itemsMoveToItem" : "itemsAddToItem") }
      </MoveToItem>
      <ChangeTouchedStatus
        sessionsIds={[session.id]}
        touched={!touched}
      >
        { t(touched ? "sessionsMarkAsUnread" : "sessionsMarkAsRead") }
      </ChangeTouchedStatus>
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

export default SessionMenu;

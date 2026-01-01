import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import MenuItem from "@mui/material/MenuItem";

import useAppState from "widget/hooks/use-app-state";

const MoveToItem = ({ sessionsIds, handleClose, children }) => {
  const {
    setSelectedSessions,
  } = useAppState([
    "setSelectedSessions",
  ]);

  const navigate = useNavigate();

  const onSendSessions = useCallback((e) => {
    e.preventDefault();
    if (sessionsIds?.length === 0) return;
    setSelectedSessions(sessionsIds);
    if (handleClose) handleClose();
    navigate("/sendSessions");
  }, [
    navigate,
    setSelectedSessions,
    sessionsIds,
    handleClose,
  ]);

  return (
    <MenuItem onClick={onSendSessions}>
      {children}
    </MenuItem>
  );
};

export default MoveToItem;

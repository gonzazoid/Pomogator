import React, { useCallback } from "react";

import MenuItem from "@mui/material/MenuItem";

import useAppState from "widget/hooks/use-app-state";

const Delete = ({ sessionsIds, handleClose, children }) => {
  const {
    resetSelectedSessions,
    setSelectingMode,
  } = useAppState([
    "resetSelectedSessions",
    "setSelectingMode",
  ]);
  const onClickDeleteSessions = useCallback(async (e) => {
    e.preventDefault();
    if (sessionsIds.length === 0) return;
    if (handleClose) handleClose();
    const payload = {
      cmd: "deleteSessions",
      sessionsIds,
    };
    const { error } = await chrome.runtime.sendMessage(payload);
    console.log(error);
    setSelectingMode(false);
    resetSelectedSessions();
  }, [
    sessionsIds,
    handleClose,
    resetSelectedSessions,
    setSelectingMode,
  ]);

  return (
    <MenuItem onClick={onClickDeleteSessions}>
      {children}
    </MenuItem>
  );
};

export default Delete;

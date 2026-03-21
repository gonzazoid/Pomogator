import React, { useCallback } from "react";

import MenuItem from "@mui/material/MenuItem";

import useAppState from "widget/hooks/use-app-state";

const Export = ({ sessionsIds, handleClose, children }) => {
  const {
    resetSelectedSessions,
    setSelectingMode,
  } = useAppState([
    "resetSelectedSessions",
    "setSelectingMode",
  ]);
  const onClickExportSessions = useCallback(async (e) => {
    e.preventDefault();
    if (sessionsIds.length === 0) return;
    if (handleClose) handleClose();
    const payload = {
      cmd: "exportSessions",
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
    <MenuItem onClick={onClickExportSessions}>
      {children}
    </MenuItem>
  );
};

export default Export;

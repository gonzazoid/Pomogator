import React, { useCallback } from "react";

import MenuItem from "@mui/material/MenuItem";

import useAppState from "widget/hooks/use-app-state";

const ChangeStatus = ({
  sessionsIds,
  touched,
  handleClose,
  children,
}) => {
  const {
    resetSelectedSessions,
    setSelectingMode,
  } = useAppState([
    "resetSelectedSessions",
    "setSelectingMode",
  ]);
  const onClickChangeSessionStatus = useCallback(async (e) => {
    e.preventDefault();
    if (sessionsIds?.length === 0) return;
    const payload = {
      cmd: "changeSessionsTouchedStatus",
      sessionsIds,
      touched,
    };
    if (handleClose) handleClose();
    const { error } = await chrome.runtime.sendMessage(payload);
    console.log(error); // TODO
    setSelectingMode(false);
    resetSelectedSessions();
  }, [
    sessionsIds,
    touched,
    handleClose,
    resetSelectedSessions,
    setSelectingMode,
  ]);

  return (
    <MenuItem onClick={onClickChangeSessionStatus}>
      {children}
    </MenuItem>
  );
};

export default ChangeStatus;

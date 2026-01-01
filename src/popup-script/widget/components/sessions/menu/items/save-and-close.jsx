import React, { useCallback } from "react";

import MenuItem from "@mui/material/MenuItem";

// for currentSession only
const SaveAndClose = ({ handleClose, children }) => {
  const onClickSaveAndCloseSession = useCallback(async (e) => {
    e.preventDefault();
    if (handleClose) handleClose();
    await chrome.runtime.sendMessage({ cmd: "closeCurrentSession", save: true }); // TODO handle errors
  }, [handleClose]);

  return (
    <MenuItem onClick={onClickSaveAndCloseSession}>
      {children}
    </MenuItem>
  );
};

export default SaveAndClose;

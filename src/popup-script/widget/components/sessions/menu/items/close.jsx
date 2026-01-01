import React, { useCallback } from "react";

import MenuItem from "@mui/material/MenuItem";

// for currentSession only
const Close = ({ handleClose, children }) => {
  const onClickCloseSession = useCallback(async (e) => {
    e.preventDefault();
    if (handleClose) handleClose();
    await chrome.runtime.sendMessage({ cmd: "closeCurrentSession", save: false });
  }, [
    handleClose,
  ]);

  return (
    <MenuItem onClick={onClickCloseSession}>
      {children}
    </MenuItem>
  );
};

export default Close;

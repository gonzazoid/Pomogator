import React, { useState } from "react";
import styled from "styled-components";

import Menu from "@mui/material/Menu";

import TripleDotsIcon from "widget/icons/triple-dots-vertical";

/* eslint-disable-next-line no-undef */
// const platform = PLATFORM; // DefinePlugin

const SessionMenuButton = styled.button`
  margin-right: 5px;
  cursor: pointer;
  border: none;
  padding: 0px;
  padding-block: 0px;
  padding-inline: 0px;
`;

const SessionsMenu = ({ children }) => {
  const [contextMenu, setContextMenu] = useState(null);
  const handleContextMenu = (event) => {
    event.preventDefault();
    setContextMenu(
      contextMenu === null ?
        {
          mouseX: event.clientX + 2,
          mouseY: event.clientY - 6,
        } :
        // repeated contextmenu when it is already open closes it with Chrome 84 on Ubuntu
        // Other native context menus might behave different.
        // With this behavior we prevent contextmenu from the backdrop to re-locale existing context menus.
        null,
    );
  };
  const handleClose = () => {
    setContextMenu(null);
  };

  return (
    <SessionMenuButton type="button" onClick={handleContextMenu} style={{ cursor: "pointer" }}>
      <TripleDotsIcon />
      <Menu
        open={contextMenu !== null}
        onClose={handleClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null ?
            { top: contextMenu.mouseY, left: contextMenu.mouseX } :
            undefined
        }
      >
        {children}
      </Menu>
    </SessionMenuButton>
  );
};

export default SessionsMenu;

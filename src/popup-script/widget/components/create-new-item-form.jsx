import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import AddNewIcon from "widget/icons/add-new";

import CreateOrUpdateItemForm from "./create-or-update-item-form";

const IconContainer = styled.span`
  float: right;
  transition: transform 0.4s;
  transform: ${props => (props.visible ? "rotate(45deg)" : "rotate(0)")};
  path {
    transition: fill .4s ease;
  }
`;

const CreateButton = ({ onChangeVisibility }) => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  const onClick = useCallback(() => {
    setVisible(!visible);
    if (onChangeVisibility) onChangeVisibility(!visible);
  }, [visible, onChangeVisibility]);

  /* eslint-disable jsx-a11y/click-events-have-key-events */
  /* eslint-disable jsx-a11y/no-static-element-interactions */
  return (
    <>
      <IconContainer
        data-tooltip-id="tooltip"
        data-tooltip-content={t(visible ? "closeItem" : "createItem")}
        data-tooltip-place="top-start"
        data-tooltip-offset="6"
        onClick={onClick}
        visible={visible}
      >
        <AddNewIcon color={visible ? "rgb(214,36,46)" : "rgb(78,188,59)"} />
      </IconContainer>
      { visible ? <CreateOrUpdateItemForm onCreated={onClick} /> : null }
    </>
  );
  /* eslint-enable jsx-a11y/no-static-element-interactions */
  /* eslint-enable jsx-a11y/click-events-have-key-events */
};

export default CreateButton;

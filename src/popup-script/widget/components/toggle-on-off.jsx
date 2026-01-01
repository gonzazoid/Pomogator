import React, { useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import Toggle from "react-toggle";
import "react-toggle/style.css";

import useAppState from "widget/hooks/use-app-state";

const ToggleContainer = styled.span`
  & .on-off .react-toggle-track {
    width: ${props => props.width}px;
  }
  & .on-off .react-toggle-thumb {
    border: none;
  }
  & .on-off.react-toggle--checked .react-toggle-thumb {
    left: ${props => props.width - 23}px !important;
  }
`;

const On = styled.div`
  color: white;
  align-content: center;
  left: 2px;
  position: absolute;
  height: 100%;
`;

const Off = styled.div`
  color: white;
  align-content: center;
  right: 0px;
  position: absolute;
  height: 100%;
`;

const ToggleOnOff = () => {
  const { t } = useTranslation();
  const {
    on,
    setOn,
  } = useAppState([
    "on",
    "setOn",
  ]);

  const onChange = useCallback(() => {
    setOn(!on);
  }, [on, setOn]);
  console.log("ON???", on);
  return (
    <ToggleContainer width={55}>
      <Toggle
        icons={{
          checked: <On>{t("on")}</On>,
          unchecked: <Off>{t("off")}</Off>,
        }}
        checked={on}
        defaultChecked={on}
        onChange={onChange}
        className="on-off"
      />
    </ToggleContainer>
  );
};

export default ToggleOnOff;

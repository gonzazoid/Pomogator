import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import Toggle from "react-toggle";
import "react-toggle/style.css";

const ToggleContainer = styled.span`
  margin-left: 5px;
  & .filter-items .react-toggle-track {
    width: ${props => props.width}px;
    background-color: ${props => (props.checked ? "#19AB27" : "rgb(121 143 123)")};
  }
& .filter-items .react-toggle-thumb {
    border: none;
  }
  & .filter-items.react-toggle--checked .react-toggle-thumb {
    left: ${props => props.width - 23}px !important;
  }
  & .filter-items.react-toggle--checked:hover .react-toggle-track {
    background-color: ${props => (props.checked ? "#19AB27" : "rgb(121 143 123)")};
  }
  .filter-items.react-toggle:hover:not(.react-toggle--disabled) .react-toggle-track {
    background-color: ${props => (props.checked ? "#19AB27" : "rgb(121 143 123)")};
  }
`;

const Active = styled.div`
  color: white;
  align-content: center;
  left: 13px;
  position: absolute;
  height: 100%;
  font-size: 12px;
`;

const Inactive = styled.div`
  color: white;
  align-content: center;
  min-width: 70px;
  right: 0px;
  position: absolute;
  height: 100%;
  font-size: 12px;
`;

const ToggleActiveInactiveItem = ({ defaultChecked, onChange }) => {
  const { t } = useTranslation();
  return (
    <ToggleContainer width={110} checked={defaultChecked}>
      <Toggle
        icons={{
          checked: <Active>{t("itemActive")}</Active>,
          unchecked: <Inactive>{t("itemInactive")}</Inactive>,
        }}
        defaultChecked={defaultChecked}
        onChange={onChange}
        className="filter-items"
      />
    </ToggleContainer>
  );
};

export default ToggleActiveInactiveItem;

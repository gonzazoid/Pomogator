import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import Toggle from "react-toggle";
import "react-toggle/style.css";

const ToggleContainer = styled.span`
  & .filter-items .react-toggle-track {
    width: ${props => props.width}px;
    background-color: #19AB27;
  }
& .filter-items .react-toggle-thumb {
    border: none;
  }
  & .filter-items.react-toggle--checked .react-toggle-thumb {
    left: ${props => props.width - 23}px !important;
  }
  & .filter-items.react-toggle--checked:hover .react-toggle-track {
    background-color: #19AB27;
  }
  .filter-items.react-toggle:hover:not(.react-toggle--disabled) .react-toggle-track {
    background-color: #19AB27;
  }
`;

const All = styled.div`
  color: white;
  align-content: center;
  left: 6px;
  position: absolute;
  height: 100%;
`;

const Mine = styled.div`
  color: white;
  align-content: center;
  right: 5px;
  position: absolute;
  height: 100%;
`;

const ToggleAllMineItems = ({ defaultChecked, onChange }) => {
  const { t } = useTranslation();
  return (
    <ToggleContainer width={70}>
      <Toggle
        icons={{
          checked: <All>{t("itemsAll")}</All>,
          unchecked: <Mine>{t("itemsMine")}</Mine>,
        }}
        defaultChecked={defaultChecked}
        onChange={onChange}
        className="filter-items"
      />
    </ToggleContainer>
  );
};

export default ToggleAllMineItems;

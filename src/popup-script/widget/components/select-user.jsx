import React, { useEffect, useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

import useAppState from "widget/hooks/use-app-state";

const AutoComplete = styled(Autocomplete)`
  & .MuiInputBase-input {
    height: 20px;
  }
  & .MuiOutlinedInput-root.MuiInputBase-sizeSmall {
    padding-top: 1px !important;
    padding-bottom: 1px !important;
    padding-left: 1px !important;
  }
  & .MuiInputLabel-outlined {
    font-size: 1rem;
    line-height: 0.7em;
  }
`;

const SelectUser = ({ user, onInputChange, onChange }) => {
  const { t } = useTranslation();
  const {
    users,
  } = useAppState([
    "users",
  ]);

  const [options, setOptions] = useState(Object.values(users).filter(profile => profile.publicName));
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    let active = true;
    const returnEffect = () => {
      active = false;
    };

    if (!inputValue) return returnEffect;
    const payload = {
      cmd: "getUsers",
      query: {
        startsWith: inputValue,
      },
    };
    chrome.runtime.sendMessage(payload)
      .then(({ result }) => { // TODO check if error
        if (active) setOptions(result);
      });
    return returnEffect;
  }, [inputValue]);

  const _onInputChange = useCallback((event, newInputValue) => {
    setInputValue(newInputValue);
    if (onInputChange) {
      onInputChange(event, newInputValue);
    }
  }, [onInputChange]);

  return (
    <AutoComplete
      value={user}
      disablePortal
      options={options}
      sx={{ width: "95%" }}
      size="small"
      ListboxProps={{ slotProps: { style: { maxHeight: 20 } } }}
      getOptionLabel={option => option.publicName}
      onChange={onChange}
      onInputChange={_onInputChange}
      renderInput={params => <TextField {...params} label={t("user")} />}
    />
  );
};

export default SelectUser;

import React, { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import useAppState from "widget/hooks/use-app-state";

import CreateNewItemForm from "widget/components/create-new-item-form";
import ItemsView from "widget/components/items-view";
import ToggleAllMineItems from "widget/components/toggle-all-mine-items";

import Page from "./page";

const ItemsPage = () => {
  const {
    profile,
    selectedSessions,
    resetSelectedSessions,
    setSelectingMode,
  } = useAppState([
    "profile",
    "selectedSessions",
    "resetSelectedSessions",
    "setSelectingMode",
  ]);
  const { selectAll, action } = useParams();
  const select = selectAll === "all";

  const [all, setAll] = useState(select);
  const [isCreateFormVisible, setIsCreateFormVisible] = useState(false);
  const navigate = useNavigate();
  const changeSelectFilterFunction = useCallback(() => {
    setAll(!all);
  }, [all]);

  useEffect(() => {
    // TODO not in select mode with sell (it can be in select mode with buy items)
    chrome.runtime.sendMessage({ cmd: "fetchActiveItems" });
  });

  const filterFunction = useCallback((item) => {
    if (all) return true;
    return item?.ownerId === profile.id;
  }, [all, profile]);

  const onSelect = useCallback((itemId) => {
    chrome.runtime.sendMessage({ cmd: "moveSessionsToItem", sessionsIds: selectedSessions, itemId }) // TODO check err response
      .finally(() => {
        resetSelectedSessions();
        setSelectingMode(false);
      });

    navigate(-1);
  }, [
    navigate,
    selectedSessions,
    setSelectingMode,
    resetSelectedSessions,
  ]);

  return (
    <Page>
      { isCreateFormVisible ? null : <ToggleAllMineItems defaultChecked={all} onChange={changeSelectFilterFunction} /> }
      <CreateNewItemForm onChangeVisibility={setIsCreateFormVisible} />
      { isCreateFormVisible ? null : <ItemsView filterFunction={filterFunction} onSelect={action === "select" ? onSelect : undefined} /> }
    </Page>
  );
};

export default ItemsPage;

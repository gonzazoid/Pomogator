import React, { useCallback, useEffect } from "react";

import ItemsView from "widget/components/items-view";

import useAppState from "widget/hooks/use-app-state";

import Page from "./page";

const ItemsPage = () => {
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  useEffect(() => {
    chrome.runtime.sendMessage({ cmd: "fetchBookmarkedItems" });
  });

  const filterFunction = useCallback((item) => {
    const decision = !!profile?.settings?.itemsView?.[item.id]?.bookmarked;
    return decision;
  }, [profile]);

  return (
    <Page>
      <ItemsView filterFunction={filterFunction} />
    </Page>
  );
};

export default ItemsPage;

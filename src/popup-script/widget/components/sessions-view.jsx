import React, { useCallback, useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import useAppState from "widget/hooks/use-app-state";

import SessionView from "./session-view";
import ItemView from "./item-view";
import P from "./p";

const groupByItems = (sessions) => {
  const items = (
    sessions
      .filter(session => session)
      .reduce((acc, session) => {
        if (!(session.itemId in acc)) acc[session.itemId] = [];
        acc[session.itemId].push(session);
        return acc;
      }, {})
  );
  return Object.values(items).sort((group1, group2) => {
    if (!group1[0].itemId) return -1;
    if (!group2[0].itemId) return 1;
    return group1[0].itemId.localeCompare(group2[0].itemId);
  });
};

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const Row = platform === "desktop" ?
  styled.tr`
    height: 20px;
    cursor: pointer;
  ` :
  styled.tr`
    height: 3.2rem;
    cursor: pointer;
    font-size: 1.8rem;
  `;

const Tbody = styled.tbody`
  &:before {
    content: '';
    display: block;
    height: 15px;
  }
`;

const TableContainer = styled.div`
  width: 100%;
  height: 370px;
  min-height: 370px;
  max-height: 370px;
  overflow-y: hidden;
  &:hover {
    overflow-y: scroll;
  }
`;

const Table = styled.table`
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
  position: relative;
  empty-cells: hide;
`;

const Session = ({ session, selected }) => (
  <SessionView
    key={session.id}
    session={session}
    selected={selected}
  />
);

const UserName = styled.span`
  -webkit-font-smoothing: antialiased;
  font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  font-size: .8125rem;
  font-weight: 500;
  line-height: 1rem;
  color: #6F7577;
  &:hover {
    color: #548EAA;
  }
`;

const Owner = ({ item }) => {
  const {
    users,
  } = useAppState([
    "users",
  ]);
  const userName = users?.[item.ownerId]?.publicName || "anonymous";
  return <UserName>{userName}</UserName>;
};

const Span = styled.span`
  display: inline-block;
  transform: rotate(${props => (props.opened ? 90 : 0)}deg) scale(0.7, 1.4) ;
  transition: transform 0.4s;
`;

const Title = styled.span`
  margin-left: 7px;
  font-weight: bold;
`;

const Button = styled.button`
  cursor: pointer;
  border: none;
  padding: 0px;
  padding-block: 0px;
  padding-inline: 0px;
  color: #6F7577;
`;

const UnfoldItemButton = ({ opened, itemId, children }) => {
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const onClick = useCallback(() => {
  // TODO move to updateSettings or something
    const { settings } = profile;
    const newSettings = {
      ...(settings ?? {}),
      itemsView: {
        ...(settings?.itemsView ?? {}),
        [itemId]: {
          ...(settings?.itemsView?.[itemId] ?? {}),
          opened: !opened,
        },
      },
    };
    chrome.runtime.sendMessage({ cmd: "updateProfile", update: { settings: newSettings } });
  }, [opened, profile, itemId]);
  if (!itemId) return null;
  return (
    <Button type="button" onClick={onClick}>
      <Span opened={opened}> &gt; </Span>
      { children }
    </Button>
  );
};

const ShowItemButtonContainer = styled.button`
  cursor: pointer;
  border: none;
  padding: 0px;
  padding-block: 0px;
  padding-inline: 0px;
  color: #6F7577;
`;

const TooltipContainer = styled.span`
  margin-left: 10px;
`;

const Tooltip = ({ hint, children }) => (
  <TooltipContainer
    data-tooltip-id="tooltip"
    data-tooltip-content={hint}
    data-tooltip-place="top-start"
    data-tooltip-offset="11"
  >
    {children }
  </TooltipContainer>
);

const ShowItemButton = ({ showItem, onClick }) => {
  const { t } = useTranslation();
  return (
    <ShowItemButtonContainer onClick={onClick}>
      {
        showItem ? (
          <Tooltip hint={t("sessionsHideItem")}>
            <VisibilityOffIcon fontSize="small" />
          </Tooltip>
        ) : (
          <Tooltip hint={t("sessionsShowItem")}>
            <VisibilityIcon fontSize="small" />
          </Tooltip>
        )
      }
    </ShowItemButtonContainer>
  );
};

const ToolsContainer = styled.div`
  display: flex;
  flex-direction: row;
  float: right;
  gap: 10px;
`;

const GroupTools = ({ item, showItem, onShowItemClick }) => (
  <ToolsContainer>
    <ShowItemButton showItem={showItem} onClick={onShowItemClick} />
    <Owner item={item} />
  </ToolsContainer>
);

const Group = ({ group }) => {
  const { t } = useTranslation();
  const {
    currentSession,
    items,
    profile,
  } = useAppState([
    "currentSession",
    "items",
    "profile",
  ]);

  const [showItem, setShowItem] = useState(false);
  const onShowItemClick = useCallback(() => {
    setShowItem(!showItem);
  }, [showItem]);

  if (!group.length) return null;
  const { itemId } = group[0];
  const item = items?.[itemId];

  if (item) {
    const isItemUnfolded = profile?.settings?.itemsView?.[itemId]?.opened === true;
    return (
      <Tbody>
        <Row>
          <th align="left">
            <UnfoldItemButton opened={isItemUnfolded} itemId={itemId}>
              <Title>{item.title} ({group.length})</Title>
            </UnfoldItemButton>
            <GroupTools item={item} showItem={showItem} onShowItemClick={onShowItemClick} />
          </th>
        </Row>
        {
          showItem ? (
            <Row>
              <ItemView item={item} mode="short" />
            </Row>
          ) : null
        }
        { isItemUnfolded ? group.map(session => <Session session={session} selected={session.id === currentSession} />) : null }
      </Tbody>
    );
  }
  return (
    <tbody>
      <Row>
        <th align="left">{t("sessionsNotDistributed")} ({group.length})</th>
      </Row>
      { group.map(session => <Session session={session} selected={session.id === currentSession} />) }
    </tbody>
  );
};

export default ({ sessions }) => {
  const { t } = useTranslation();
  if (!sessions || !sessions.length) {
    return (
      <P>
        {t("sessionsEmptyListMessage")}
      </P>
    );
  }

  const groupedByItems = groupByItems(sessions);

  return (
    <TableContainer>
      <Table>
        {groupedByItems.map(group => <Group group={group} />)}
      </Table>
    </TableContainer>
  );
};

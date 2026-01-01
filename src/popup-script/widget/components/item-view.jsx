import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import EditNoteIcon from "@mui/icons-material/EditNote";

import useAppState from "widget/hooks/use-app-state";

import SessionsBuyForm from "widget/components/sessions-buy-form";

const Button = styled.button`
  margin: 0px;
  padding: 0px;
  border: none;
  background-color: transparent;
`;

const Container = styled.div`
  border: 1px solid #BBCDD6;
  border-radius: 5px;
  background-color: ${props => (props.mine ? "#f7f6e9" : (props.active ? "white" : "transparent"))};
`;

const Header = styled.h4`
  margin-top: 5px;
  margin-left: 5px;
  margin-bottom: 0px;
  color: #6F7577;
  &:hover {
    color: #548EAA;
  }
`;

const Desc = styled.div`
  white-space: wrap;
  margin-top: 20px;
  margin-left: 10px;
  font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5rem;
  color: #6F7577;
  &:hover {
    color: #548EAA;
  }
`;

const DescRow = styled.div`
  margin-left: 5px;
  font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
  font-size: .8125rem;
  font-weight: 500;
  line-height: 1.5rem;
  color: #6F7577;
`;

const ItemTools = styled.div`
  float: right;
`;

const UserName = styled.span`
  position: absolute;
  right: 10px;
  top: 5px;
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

const IconContainer = styled.span``;

const EditItem = ({ item }) => {
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const navigate = useNavigate();
  const onClick = useCallback(() => {
    navigate(`/itemEdit/${item.id}`);
  }, [item, navigate]);

  const isMine = item.ownerId === profile.id;

  if (!isMine) return null;
  return (
    <Button type="button" onClick={onClick}>
      <EditNoteIcon />
    </Button>
  );
};

const AddToBookmarks = ({ itemId }) => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const addToBookmarks = useCallback(() => {
    const { settings } = profile;
    const newSettings = {
      ...(settings ?? {}),
      itemsView: {
        ...(settings?.itemsView ?? {}),
        [itemId]: {
          ...(settings?.itemsView?.[itemId] ?? {}),
          bookmarked: true,
        },
      },
    };
    chrome.runtime.sendMessage({ cmd: "updateProfile", update: { settings: newSettings } });
  }, [profile, itemId]);

  const removeFromBookmarks = useCallback(() => {
    const { settings } = profile;
    const newSettings = {
      ...(settings ?? {}),
      itemsView: {
        ...(settings?.itemsView ?? {}),
        [itemId]: {
          ...(settings?.itemsView?.[itemId] ?? {}),
          bookmarked: false,
        },
      },
    };
    chrome.runtime.sendMessage({ cmd: "updateProfile", update: { settings: newSettings } });
  }, [profile, itemId]);

  const isBookmarked = profile?.settings?.itemsView?.[itemId]?.bookmarked;

  return (
    <IconContainer
      data-tooltip-id="tooltip"
      data-tooltip-content={isBookmarked ? t("itemViewRemoveBookmark") : t("itemViewAddBookmark")}
      data-tooltip-place="top-start"
      data-tooltip-offset="6"
    >
      {
        isBookmarked ?
          <BookmarkIcon onClick={removeFromBookmarks} sx={{ color: "#FFA400" }} /> :
          <BookmarkBorderIcon onClick={addToBookmarks} sx={{ color: "#FFA400" }} />
      }
    </IconContainer>
  );
};

export default ({ item, mode }) => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const isMine = item.ownerId === profile.id;

  return (
    <Container mine={isMine} active={item.active}>
      {mode !== "short" ? <><Header>{item.title}</Header><Owner item={item} /></> : null }
      <DescRow><ItemTools><EditItem item={item} /><AddToBookmarks itemId={item.id} /></ItemTools></DescRow>
      <Desc>{item.description}</Desc>
      <DescRow>{t("priceForSession", { count: item.price })}</DescRow>
      <DescRow>{t("sessionsAvailable", { count: item.available || 0 })}</DescRow>
      {
        !isMine && item.available ? (
          <SessionsBuyForm item={item} />
        ) : null
      }
    </Container>
  );
};

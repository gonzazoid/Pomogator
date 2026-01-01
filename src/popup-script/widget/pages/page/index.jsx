import React, { useCallback, useEffect } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";

import { Tooltip } from "react-tooltip";

import useAppState from "widget/hooks/use-app-state";

import Balance from "widget/components/accounts/balance";
import LinkButton from "widget/components/link-button";

import Header from "./header";
import Footer from "./footer";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const Container = platform === "desktop" ?
  styled.div`
    overflow: hidden;
    padding: 10px;
  ` :
  styled.div`
    overflow: hidden;
    padding: 0.1rem;
    margin: 2rem;
  `;

const PageToolBar = styled.span`
  position: absolute;
  right: 10px;
  top: 20px;
`;

const UserContainer = platform === "desktop" ?
  styled.span`
    -webkit-font-smoothing: antialiased;
    font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: .8125rem;
    font-weight: 700;
    line-height: 1rem;
    color: gray;
    font-weight: bold;
    margin-left: 5px;
  ` :
  styled.span`
    -webkit-font-smoothing: antialiased;
    font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    font-size: 2rem;
    font-weight: 700;
    line-height: 2.1rem;
    color: gray;
    font-weight: bold;
    margin-left: 5px;
  `;

const Button = styled.button`
  background-color: transparent;
  outline: none;
  border: none;
  padding: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
`;

const User = () => {
  const navigate = useNavigate();

  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const profileOnClick = useCallback((evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    navigate("/profile");
  }, [navigate]);

  return (
    <Button
      onClick={profileOnClick}
    >
      <UserContainer>{ profile.login }</UserContainer>
    </Button>
  );
};

const SignIn = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const showProfile = useCallback((e) => {
    e.preventDefault();
    navigate("/profile");
  }, [navigate]);

  return (
    <LinkButton type="button" onClick={showProfile}>
      {t("loginButton")}
    </LinkButton>
  );
};

const headers = {
  "/": "pagesSessionsHeader",
  "/items": "pagesItemsHeader",
  "/itemEdit": "pagesEditItemHeader",
  "/profile": "pagesProfileHeader",
  "/money": "pagesFinancesHeader",
  "/settings": "pagesSettingsHeader",
  "/login": "pagesAuthorizationHeader",
  "/signup": "pagesSignupHeader",
  "/bookmarked-items": "pagesBookmarksHeader",
  "/about": "pagesAboutHeader",
};

const Page = ({
  children,
}) => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  useEffect(() => {
    let taskId; // undefined!!!
    const checker = async () => {
      if (profile?.authToken) {
        const { error, result } = await chrome.runtime.sendMessage({ cmd: "updateBalance" });
        console.log(error, result);
        if (error) {
          // TODO do something
          return;
        }
      }
      if (taskId !== null) {
        // TODO not good enough
        taskId = setTimeout(checker, 60000);
      }
    };
    checker();
    return () => {
      if (taskId !== null) {
        clearTimeout(taskId);
        taskId = null;
      }
    };
  }, [profile]);

  const location = useLocation();
  const pathname = location.pathname.split("/").slice(0, 2).join("/");

  return (
    <Container>
      <Header>{pathname in headers ? t(headers[pathname]) : "" }</Header>
      {
        ["/login", "/signup", "/profile", "/about"].includes(pathname) ? null : (
          profile?.authToken ? (
            <PageToolBar>
              <User />
              <Balance amount={profile?.accounts?.balance} />
            </PageToolBar>
          ) : (
            <PageToolBar>
              <SignIn />
            </PageToolBar>
          )
        )
      }
      {children}
      <Footer />
      <Tooltip id="tooltip" />
    </Container>
  );
};

export default Page;

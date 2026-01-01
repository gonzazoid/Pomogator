import React, { useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import LogoutButton from "widget/components/logout-button";
import EditProfileForm from "widget/components/edit-profile-form";
import Logo from "widget/components/logo";
import P from "widget/components/p";

import useAppState from "widget/hooks/use-app-state";

import LinkButton from "widget/components/link-button";

import Page from "./page";

const ShowFormButton = ({ onClick, children }) => (
  <LinkButton type="button" onClick={onClick}>{children}</LinkButton>
);

const Container = styled.div`
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  font-family: sans-serif;
  font-size: 14px;
`;

const LogoutContainer = styled.div`
  align-self: flex-end;
`;

const ProfilePage = () => {
  const { t } = useTranslation();
  const {
    profile,
  } = useAppState([
    "profile",
  ]);

  const navigate = useNavigate();

  const showLoginForm = useCallback((e) => {
    e.preventDefault();
    navigate("/login");
  }, [navigate]);

  const showSignUpForm = useCallback((e) => {
    e.preventDefault();
    navigate("/signup");
  }, [navigate]);

  if (!profile?.authToken) {
    return (
      <>
        <Logo src="icon64.png" />
        <Page>
          <P>
            {t("youAreNotLoggedinMessage")}
          </P>
          <P>
            {t("please")}&#32;
            <ShowFormButton onClick={showLoginForm}>
              {t("signin")}
            </ShowFormButton> {t("or")}&#32;
            <ShowFormButton onClick={showSignUpForm}>
              {t("signup")}
            </ShowFormButton>
          </P>
        </Page>
      </>
    );
  }

  return (
    <Page>
      <Container>
        <LogoutContainer>
          <LogoutButton />
        </LogoutContainer>
        <EditProfileForm />
      </Container>
    </Page>
  );
};

export default ProfilePage;

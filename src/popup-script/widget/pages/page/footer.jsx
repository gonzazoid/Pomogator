import React, { useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";

import ArrowBackIcon from "@mui/icons-material/ArrowBackIos";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InfoIcon from "@mui/icons-material/Info";

import ToggleOnOff from "widget/components/toggle-on-off";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin

const PositionFixedContainer = platform === "desktop" ?
  styled.div`
    position: fixed;
    bottom: 15px;
    right: 15px;
  ` :
  styled.div`
    position: fixed;
    bottom: 15px;
    right: 15px;
    margin-bottom: 1rem;
  `;

const PositionFixedBackContainer = styled.div`
  position: fixed;
  bottom: 15px;
  left: 15px;
`;

const PositionOnOffContainer = styled.div`
  position: fixed;
  bottom: 15px;
  left: 5px;
`;

const Container = styled.div`
  margin: 0 16px;
  padding: 10px 0 0;
  display: flex;
  flex-direction: row;
  ${props => props.justifyContentEnd && "justify-content: flex-end;"}
}
`;

const Button = styled.button`
  background-color: transparent;
  outline: none;
  border: none;
  padding: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  &:nth-last-child(even) {
    margin: 0 20px;
  }
`;

const ButtonBack = styled.button`
  background-color: transparent;
  outline: none;
  display: flex;
  align-items: center;
  border: none;
  margin: 2px 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
`;

const TextBack = platform === "desktop" ?
  styled.span`
    font-family: Arial, Helvetica, sans-serif;
    font-weight: 600;
    font-size: 14px;
    &::before {
      content: " ";
      display: inline-block;
      width: 9px;
    }
    color: rgb(111, 117, 119);
  ` :
  styled.span`
    font-family: Arial, Helvetica, sans-serif;
    font-weight: 600;
    font-size: 3rem;
    &::before {
      content: " ";
      display: inline-block;
      width: 9px;
    }
    color: rgb(111, 117, 119);
  `;

const TooltipContainer = styled.span`
  margin-left: 10px;
`;

const Tooltip = ({ hint, children }) => (
  <TooltipContainer
    data-tooltip-id="tooltip"
    data-tooltip-content={hint}
    data-tooltip-place="top-start"
    data-tooltip-offset="6"
  >
    {children }
  </TooltipContainer>
);

const Footer = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const pathname = location && location.pathname;
  const isHome = pathname === "/";

  const aboutOnClick = useCallback((evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    navigate("/about");
  }, [navigate]);

  const itemsOnClick = useCallback((evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    navigate("/items/all/sell/doNothing");
  }, [navigate]);

  const bookmarkedOnClick = useCallback((evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    navigate("/bookmarked-items");
  }, [navigate]);

  const moneyOnClick = useCallback((evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    navigate("/money");
  }, [navigate]);

  const backOnClick = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  if (!isHome) {
    return (
      <PositionFixedBackContainer>
        <Container
          justifyContentEnd={isHome}
        >
          <ButtonBack
            onClick={backOnClick}
          >
            <ArrowBackIcon
              sx={{
                height: platform === "desktop" ? "" : "3rem",
                width: platform === "desktop" ? "" : "3rem",
                color: "rgb(111, 117, 119)",
              }}
            />
            <TextBack>{t("backButton")}</TextBack>
          </ButtonBack>
        </Container>
      </PositionFixedBackContainer>
    );
  }

  return (
    <>
      <PositionOnOffContainer>
        <Container
          justifyContentEnd={isHome}
        >
          <ToggleOnOff />
        </Container>
      </PositionOnOffContainer>
      <PositionFixedContainer>
        <Container
          justifyContentEnd={isHome}
        >
          <Tooltip hint={t("tooltipAds")}>
            <Button
              onClick={itemsOnClick}
            >
              <ContentCopyIcon
                sx={{
                  height: platform === "desktop" ? "24px" : "3rem",
                  width: platform === "desktop" ? "24px" : "3rem",
                  color: "#6F7577",
                  transform: "scale(-1, 1)",
                }}
              />
            </Button>
          </Tooltip>
          <Tooltip hint={t("tooltipBookmarks")}>
            <Button onClick={bookmarkedOnClick}>
              <BookmarksIcon
                sx={{
                  color: "#FFA400",
                  height: platform === "desktop" ? "24px" : "3rem",
                  width: platform === "desktop" ? "24px" : "3rem",
                }}
              />
            </Button>
          </Tooltip>
          <Tooltip hint={t("tooltipFunds")}>
            <Button onClick={moneyOnClick}>
              <MonetizationOnIcon
                sx={{
                  color: "#19AB27",
                  height: platform === "desktop" ? "24px" : "3rem",
                  width: platform === "desktop" ? "24px" : "3rem",
                }}
              />
            </Button>
          </Tooltip>
          <Tooltip hint={t("tooltipAbout")}>
            <Button onClick={aboutOnClick}>
              <InfoIcon
                sx={{
                  color: "#6F7577",
                  height: platform === "desktop" ? "24px" : "3rem",
                  width: platform === "desktop" ? "24px" : "3rem",
                }}
              />
            </Button>
          </Tooltip>
        </Container>
      </PositionFixedContainer>
    </>
  );
};

export default Footer;

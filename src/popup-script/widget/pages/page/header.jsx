import React from "react";
import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const Header = platform === "desktop" ?
  styled.h4`
    margin: 0 0px 10px;
    font-size: 16px;
    font-weight: 400;
    line-height: 20px;
    color: ${props => props.color || "#6F7577"};
  ` :
  styled.h4`
    margin: 0rem 0rem 0.1rem;
    font-size: 3.4rem;
    font-weight: 400;
    line-height: 4rem;
    color: ${props => props.color || "#6F7577"};
  `;

export default ({ children }) => (
  <Header>
    {children}
  </Header>
);

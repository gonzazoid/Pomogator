import React from "react";
import styled from "styled-components";

const Header =
  styled.h4`
    margin: 0 0px 10px;
    font-size: 16px;
    font-weight: 400;
    line-height: 20px;
    color: ${props => props.color || "#6F7577"};
  `;

export default ({ children }) => (
  <Header>
    {children}
  </Header>
);

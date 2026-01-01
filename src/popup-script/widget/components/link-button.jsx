import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const LinkButton = platform === "desktop" ?
  styled.button`
    cursor: pointer;
    border: none;
    padding: 0px;
    padding-block: 0px;
    padding-inline: 0px;
    margin-left: 5px;
    text-decoration: underline;
  ` :
  styled.button`
    font-size: 3rem;
    cursor: pointer;
    border: none;
    text-decoration: underline;
  `;

export default LinkButton;

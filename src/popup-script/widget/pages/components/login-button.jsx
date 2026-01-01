import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin

const LoginButton = platform === "desktop" ?
  styled.button`
    -webkit-font-smoothing: antialiased;
    height: 24px;
    width: 212px !important;
    font-size: 14px;
    font-weight: bold;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    padding-right: 2px;
    margin: 3px;
    background-color: #19AB27;
    color: white;
  ` :
  styled.button`
    -webkit-font-smoothing: antialiased;
    height: 4rem;
    width: 60%;
    font-size: 3rem;
    font-weight: bold;
    border-radius: 0.5rem;
    border: 1px solid grey;
    padding-left: 8px;
    padding-right: 2px;
    margin: 3px;
    background-color: #19AB27;
    color: white;
  `;

export default LoginButton;

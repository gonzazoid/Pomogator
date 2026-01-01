import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const Logo = platform === "desktop" ?
  styled.img`
    display: block;
    margin-left: auto;
  ` :
  styled.img`
    padding-top: 1rem;
    padding-right: 1rem;
    width: 10rem;
    height: 10rem;
    display: block;
    margin-left: auto;
  `;

export default Logo;

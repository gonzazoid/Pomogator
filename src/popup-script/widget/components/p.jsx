import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin
const P = platform === "desktop" ?
  styled.p`
    -webkit-font-smoothing: antialiased;
    font-family: sans-serif;
    text-align: justify;
    font-size: 14px;
    color: #333333;
  ` :
  styled.p`
    -webkit-font-smoothing: antialiased;
    font-family: sans-serif;
    text-align: justify;
    font-size: 3rem;
    color: #333333;
  `;

export default P;

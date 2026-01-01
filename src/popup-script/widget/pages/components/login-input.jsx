import styled from "styled-components";

/* eslint-disable-next-line no-undef */
const platform = PLATFORM; // DefinePlugin

const LoginInput = platform === "desktop" ?
  styled.input`
    height: 24px;
    width: 200px;
    font-size: 14px;
    border-radius: 3px;
    border: 1px solid grey;
    padding-left: 8px;
    margin: 3px;
 ` :
  styled.input`
    height: 3.6rem;
    width: 60%;
    font-size: 3rem;
    border-radius: 0.5rem;
    border: 1px solid grey;
    padding-left: 0.5rem;
    margin: 0.1rem;
 `;

export default LoginInput;

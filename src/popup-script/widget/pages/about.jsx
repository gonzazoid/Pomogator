import React from "react";
import styled from "styled-components";

import Logo from "widget/components/logo";
import P from "widget/components/p";

import Page from "./page";

const Content = styled.div`
  height: 420px;
  min-height: 420px;
  max-height: 420px;
  overflow-y: hidden;
  &:hover {
    overflow-y: scroll;
  }
`;

const AboutPage = () => (
  <>
    <Logo src="icon64.png" />
    <Page>
      <Content>
        <P>
          Pomogator v0.9
        </P>
      </Content>
    </Page>
  </>
);

export default AboutPage;

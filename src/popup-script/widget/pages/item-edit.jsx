import React from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

import useAppState from "widget/hooks/use-app-state";
import UpdateItemForm from "widget/components/create-or-update-item-form";

import Page from "./page";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  font-family: sans-serif;
  font-size: 14px;
`;

const ItemEditPage = () => {
  const { itemId } = useParams();
  const {
    items,
  } = useAppState([
    "items",
  ]);
  return (
    <Page>
      <Container>
        <UpdateItemForm item={items[itemId]} />
      </Container>
    </Page>
  );
};

export default ItemEditPage;

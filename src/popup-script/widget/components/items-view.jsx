import React, { useCallback } from "react";
import styled from "styled-components";

import useAppState from "widget/hooks/use-app-state";

import ItemView from "./item-view";

const TableContainer = styled.div`
  width: 100%;
  height: 470px;
  min-height: 470px;
  max-height: 470px;
  overflow-y: hidden;
  &:hover {
    overflow-y: scroll;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  position: relative;
  empty-cells: hide;
`;

const Row = styled.tr`
  height: 35px;
  cursor: pointer;
  &::before,
  &:first-child::after {
    content: " ";
    box-sizing: border-box;
    position: absolute;
    display: block;
    z-index: 0;
  }
  &:hover::before {
    margin-top: 4px;
    left: 0;
    right: 0;
    height: 27px;
    background-color: ${props => props.hoverBackground};
  }
  &:first-child::after {
    left: 16px;
    right: 16px;
    height: 35px;
    border-top: ${props => props.border};
    border-bottom: ${props => props.border};
  }
`;

const Cell = styled.td`
  vertical-align: middle;
  position: relative;
  white-space: nowrap;
  font-size: 14px;
  color: ${props => props.color || "black"};
`;

const RenderItem = ({ onSelect, itemId }) => {
  const {
    items,
  } = useAppState([
    "items",
  ]);

  const onClick = useCallback(() => onSelect && onSelect(itemId), [onSelect, itemId]);

  return (
    <Row key={itemId} onClick={onClick}>
      <Cell width="100%">
        <ItemView item={items[itemId]} />
      </Cell>
    </Row>
  );
};

export default ({ onSelect, filterFunction }) => {
  const {
    items,
  } = useAppState([
    "items",
  ]);

  if (!items || !Object.keys(items).length) return null;

  const itemsToRender = Object.values(items).filter(filterFunction || (item => item)).map(item => item.id);

  return (
    <TableContainer>
      <Table>
        <tbody>
          {itemsToRender.map(itemId => <RenderItem itemId={itemId} onSelect={onSelect} />)}
        </tbody>
      </Table>
    </TableContainer>
  );
};

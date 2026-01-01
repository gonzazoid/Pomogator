import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

import ToggleActiveInactiveItem from "./toggle-active-inactive-item";

import ItemEditError from "./errors/item-edit-error";
import SuccessMessage from "./success-message";
import P from "./p";

const Info = styled.div`
  margin-top: 10px;
`;

const Fieldset = styled.fieldset`
  border: solid 1px #BBCDD6;;
`;

const Legend = styled.legend`
  color: #548EAA;
`;

const Input = styled.input`
  height: 20px;
  width: 95%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const InputNumber = styled.input`
  height: 20px;
  width: 20%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const TextArea = styled.textarea`
  height: 100px;
  width: 95%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  margin: 3px;
`;

const Button = styled.button`
  box-sizing: initial;
  -webkit-font-smoothing: antialiased;
  height: 24px;
  width: 95%;
  font-size: 14px;
  border-radius: 3px;
  border: 1px solid grey;
  padding-left: 8px;
  padding-right: 2px;
  margin: 3px;
  color: ${props => (props.status === "" && props.wasChanged ? "white" : "")};
  background-color: ${props => (props.status === "" && props.wasChanged ? "rgb(25, 171, 39)" : "")};
  font-weight: ${props => (props.status === "" && props.wasChanged ? "bold" : "")};
`;

const CreateOrUpdateItemForm = ({ item, onCreated }) => {
  const { t } = useTranslation();

  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item?.price ?? "");
  const [active, setActive] = useState(item?.active ?? true);

  const [errorStatus, setErrorStatus] = useState("");
  const [success, setSuccess] = useState(null);
  const [successAction, setSuccessAction] = useState("");

  const closeSuccessMessage = useCallback(() => {
    setSuccess(null);
  }, []);

  const checkIfOk = useCallback(() => {
    if (!title) return "titleIsEmpty";

    if (!active) return "";

    if (!description) return "descriptionIsEmpty";
    if (!price) return "priceIsEmpty";
    return "";
  }, [
    active,
    title,
    description,
    price,
  ]);

  const onTitleChanged = useCallback((e) => {
    setErrorStatus("");
    setSuccess(null);
    setTitle(e.target.value);
  }, []);
  const onDescriptionChanged = useCallback((e) => {
    setErrorStatus("");
    setSuccess(null);
    setDescription(e.target.value);
  }, []);
  const onPriceChanged = useCallback((e) => {
    try {
      if (e.target.value.split("").some(char => !"0123456789".includes(char))) throw NaN;
      setErrorStatus("");
      setSuccess(null);
      setPrice(e.target.value);
    } catch {}
  }, []);

  const onActiveChanged = useCallback(() => {
    setErrorStatus("");
    setSuccess(null);
    setActive(!active);
  }, [active]);

  const wasChanged = (
    (item && item.price !== price) || (!item && price !== "") ||
    (item && item.active !== active) ||
    (!item && title !== "") ||
    (!item && description !== "")
  );

  const onSubmit = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!wasChanged) return;

    setSuccess(null);
    const status = checkIfOk();
    if (status !== "") {
      setErrorStatus(status);
      return;
    }

    const payload = {
      cmd: item ? "updateItem" : "createItem",
      item: {
        id: item ? item.id : undefined,
        title,
        description,
        sell: true,
        price: price || "0",
        capacity: "0",
        active,
      },
    };

    const { error } = await chrome.runtime.sendMessage(payload);

    if (error) {
      setErrorStatus(error);
    } else {
      if (!item) {
        setTitle("");
        setDescription("");
        setPrice("");
      }
      const _successAction = active ? (item && item.active ? t("itemUpdated") : t("itemPublished")) : t("itemSaved");
      setSuccessAction(_successAction);
      setSuccess(true);
      if (onCreated) onCreated();
    }
  }, [
    t,
    item,
    title,
    description,
    price,
    active,
    onCreated,
    wasChanged,
    checkIfOk,
  ]);

  const buttonTitle = (
    item ? t("itemSaveChanges") : (active ? t("itemPublish") : t("itemSave"))
  );

  /* eslint-disable jsx-a11y/label-has-associated-control */
  /* eslint-disable max-len */
  return (
    <>
      {
        !item ? (
          <Info>
            <P>
              {t("itemYouAreAboutToCreate")}
            </P>
            <P>
              {t("itemWhileIsNotActive")}
            </P>
            <P>
              {t("itemAnInactiveItem")}
            </P>
            <P>
              {t("itemAnySessionCanBeDelisted")}
            </P>
          </Info>
        ) : null
      }
      <form onSubmit={onSubmit}>
        <Fieldset>
          <Legend>{title || t("itemNewItem")}</Legend>
          <ToggleActiveInactiveItem
            id="activeToggle"
            defaultChecked={active}
            onChange={onActiveChanged}
          />
          <Input
            onChange={onTitleChanged}
            value={title}
            disabled={!!item?.title && item.title.trim() !== ""}
            placeholder={t("itemAdTitle")}
          />
          <TextArea
            rows="5"
            cols="50"
            onChange={onDescriptionChanged}
            value={description}
            disabled={!!item?.description && item.description.trim() !== ""}
            placeholder={t("itemAdDesc")}
          />
          <div>
            <label htmlFor="price">
              <InputNumber id="price" onChange={onPriceChanged} value={price} />
              <span>{t("itemAdPrice")}</span>
            </label>
          </div>
        </Fieldset>
        { errorStatus === "" ? null : <ItemEditError errorStatus={errorStatus} /> }
        {
          success ? (
            <SuccessMessage onClick={closeSuccessMessage}>
              {successAction}
            </SuccessMessage>
          ) : null
        }
        <Button
          type="submit"
          status={checkIfOk()}
          wasChanged={wasChanged}
        >
          {buttonTitle}
        </Button>
      </form>
    </>
  );
  /* eslint-enable max-len */
  /* eslint-enable jsx-a11y/label-has-associated-control */
};

export default CreateOrUpdateItemForm;

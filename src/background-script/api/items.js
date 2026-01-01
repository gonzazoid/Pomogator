import { v4 as uuidv4 } from "uuid";

import profile from "./profile";
import server from "./server";

import {
  get,
  // set,
  update,
} from "./utils/storage";

import {
  lockItem,
  releaseItem,
  lockItems,
  releaseItems,
} from "./mutex-table";

class Items {
  createItem(itemData) {
    return (
      profile.credentials()
        .then(({ id, login, authToken }) => {
          const {
            title,
            description,
            sell,
            price,
            hold,
            capacity,
            active,
          } = itemData;

          const itemToCreate = {
            title,
            description,
            active,
            sell,
            price,
            hold,
            capacity,
            ownerId: id,
          };

          if (!authToken) {
            const itemId = uuidv4();
            return update("items", { [itemId]: { ...itemToCreate, id: itemId } });
          }

          return (
            server
              .createItem(login, authToken, itemToCreate)
              .then(itemId => update("items", { [itemId]: { ...itemToCreate, id: itemId } }))
          );
        })
    );
  }

  fetchItem(itemId) {
    return (
      profile.credentials()
        .then(({ login, authToken }) => (
          lockItem(itemId)
            .then(() => {
              if (!authToken) return null;
              return server.getItem(login, authToken, itemId);
            })
        ))
        .then(item => item && update("items", { [itemId]: item }))
        .finally(() => releaseItem(itemId))
    );
  }

  fetchInfo(items) {
    const itemsIds = items.map(item => item.id);
    return (
      profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return {};
          return (
            server
              .getSessionsAmount(login, authToken, itemsIds)
              .then(response => (
                items.reduce(
                  (acc, item) => ({
                    ...acc,
                    [item.id]: {
                      ...item,
                      ...(response[item.id] || {}),
                    },
                  }),
                  {},
                )
              ))
          );
        })
    );
  }

  fetch(_itemsIds) {
    if (!_itemsIds) return Promise.resolve();
    const itemsIds = _itemsIds.filter(id => id);
    if (!itemsIds.length) return Promise.resolve();

    const holder = this;
    return (
      profile.credentials()
        .then(({ login, authToken }) => (
          lockItems(itemsIds)
            .then(() => {
              if (!authToken) return [];
              return server.getItems(login, authToken, itemsIds);
            })
        ))
        .then(items => holder.fetchInfo(items))
        .then(items => update("items", items))
        .finally(() => releaseItems(itemsIds))
    );
  }

  fetchAllActive() {
    const holder = this;
    return (
      profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return server
            .getAllActiveItems(login, authToken);
        })
        .then(items => holder.fetchInfo(items))
        .then(items => update("items", items))
    );
  }

  async fetchBookmarked() {
    const profileData = await profile.get();
    const bookmarkedIds = Object.keys(profileData?.settings?.itemsView ?? {}).filter(id => profileData.settings.itemsView[id].bookmarked);
    if (!bookmarkedIds.length) return Promise.resolve();
    return this.fetch(bookmarkedIds);
  }

  fetchOwnItems() {
    const holder = this;

    return (
      profile.credentials()
        .then(({ login, authToken }) => {
          if (!authToken) return [];
          return server.getOwnItems(login, authToken);
        })
        .then(itemsIds => holder.fetch(itemsIds))
    );
  }

  async updateItem(item) {
    const items = await get("items");
    return (
      profile.credentials()
        .then(({ login, authToken }) => (
          lockItem(item.id)
            .then(() => {
              if (!authToken) return null;
              return server.updateItem(login, authToken, item);
            })
        ))
        .then(() => update("items", { [item.id]: { ...items[item.id], ...item } }))
        .finally(() => releaseItem(item.id))
    );
  }
}

const items = new Items();

export default items;

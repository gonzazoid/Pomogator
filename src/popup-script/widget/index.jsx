import React from "react";
import { Routes, Route, MemoryRouter } from "react-router-dom";

import LoginPage from "./pages/login";
import SignupPage from "./pages/sign";

import SessionsPage from "./pages/sessions";
import SendSessionsPage from "./pages/send-sessions";

import MoneyPage from "./pages/money";
import SendMoneyPage from "./pages/send-money";

import ProfilePage from "./pages/profile";

import ItemsPage from "./pages/items";
import ItemEditPage from "./pages/item-edit";
import BookmarkedItemsPage from "./pages/bookmarked-items";

import AboutPage from "./pages/about";

const Widget = () => (
  <MemoryRouter>
    <Routes>
      <Route exact path="/" Component={SessionsPage} />

      <Route path="/login" Component={LoginPage} />
      <Route path="/signup" Component={SignupPage} />

      <Route path="/money" Component={MoneyPage} />
      <Route path="/sendMoney" Component={SendMoneyPage} />

      <Route path="/profile" Component={ProfilePage} />
      <Route path="/sendSessions" Component={SendSessionsPage} />
      <Route path="/items/:selectAll/:selectSell/:action" Component={ItemsPage} />
      <Route path="/itemEdit/:itemId" Component={ItemEditPage} />
      <Route path="/bookmarked-items" Component={BookmarkedItemsPage} />
      <Route path="/about" Component={AboutPage} />
    </Routes>
  </MemoryRouter>
);

export default Widget;

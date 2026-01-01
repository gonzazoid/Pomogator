import {
  update,
} from "./utils/storage";

import server from "./server";
import profile from "./profile";

class Users {
  getUsers(query) {
    return (
      profile.credentials()
        .then(({ login, authToken }) => (
          server
            .getUsers(login, authToken, query)
        ))
    );
  }

  fetch(query) {
    return (
      this
        .getUsers(query)
        .then(users => (
          profile.get()
            .then(profileData => [...users, { id: profileData.id, publicName: profileData.publicName }])
        ))
        .then(users => users.reduce((acc, user) => ({ ...acc, [user.id]: user }), {}))
        .then(users => update("users", users))
    );
  }
}

const users = new Users();

export default users;

import { createContext, useState } from "react";

const defaultState = {
  isAuthenticated: false,
  userDetails: null,
};

export const AuthContext = createContext({
  authState: defaultState,
  validateCredentials: (userDetails) => {},
  resetState: () => {},
});

const accounts = [
  { userName: "rds", password: "rds" },
  { userName: "aman", password: "aman" },
  { userName: "admin", password: "admin" },
  { userName: "user", password: "user" },
];

function AuthContextProvider({ children }) {
  const [authState, setAuthState] = useState(defaultState);

  function validateCredentials(userDetails) {
    const userName = userDetails.userName.trim().toLowerCase();
    const password = userDetails.password.toLowerCase();
    const match = accounts.some(
      (account) =>
        account.userName === userName && account.password === password
    );
    if (!match) {
      return;
    }
    setAuthState((currentState) => {
      return {
        ...currentState,
        isAuthenticated: true,
        userDetails: { ...userDetails, userName },
      };
    });
  }

  function resetState() {
    setAuthState((currentState) => {
      return {
        ...currentState,
        isAuthenticated: true,
        userDetails: null,
      };
    });
  }

  const value = {
    authState,
    resetState: resetState,
    validateCredentials: validateCredentials,
  };

  console.log("value", value);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContextProvider;

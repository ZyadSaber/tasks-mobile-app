import { createContext } from "react";
import { Models } from "react-native-appwrite";

type AuthContextType = {
  user: Models.User<Models.Preferences> | null;
  signUp: (email: string, password: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  isLoadingUser: boolean;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

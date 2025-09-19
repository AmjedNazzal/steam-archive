"use client";

import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
} from "react";

interface GamesProvoderProps {
  children: ReactNode;
}

interface GamesContextProps {
  games: { name: string; logo: string; id: number | undefined }[] | [];
  setGames: Dispatch<
    SetStateAction<
      {
        name: string;
        logo: string;
        id: number | undefined;
      }[]
    >
  >;
}

export const GamesContext = createContext({
  games: [],
  setGames: () => {},
} as GamesContextProps);

export const GamesContextProvider = ({ children }: GamesProvoderProps) => {
  const [games, setGames] = useState<
    { name: string; logo: string; id: number | undefined }[]
  >([]);

  return (
    <GamesContext.Provider
      value={{
        games,
        setGames,
      }}
    >
      {children}
    </GamesContext.Provider>
  );
};

export const useGamesContext = () => {
  const context = useContext(GamesContext);
  if (context === undefined) {
    throw new Error("useContext must be used within a Provider");
  }
  return context;
};

export default useGamesContext;

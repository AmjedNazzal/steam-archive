"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { fetchGameDetails, fetchSteamGames } from "./lib/data";
import useGamesContext from "./context/gamesContext";
import GameDetailsModal from "./modals/gameDetailsModal";

const steamTags = [
  { genre: "Action", id: 19 },
  { genre: "Adventure", id: 21 },
  { genre: "RPG", id: 122 },
  { genre: "Strategy", id: 9 },
  { genre: "Indie", id: 492 },
  { genre: "Casual", id: 597 },
  { genre: "Simulation", id: 599 },
  { genre: "Horror", id: 1667 },
  { genre: "Sports", id: 701 },
  { genre: "Racing", id: 699 },
  { genre: "Multiplayer", id: 3859 },
  { genre: "Co-op", id: 1685 },
  { genre: "Free to Play", id: 113 },
  { genre: "Early Access", id: 493 },
  { genre: "Open World", id: 1695 },
  { genre: "Turn-Based", id: 1677 },
];

const sortOptions = [
  { label: "Popularity (most to least)", value: "Popularity_DESC" },
  { label: "Reviews (most to least)", value: "Reviews_DESC" },
];

export default function Home() {
  const { games, setGames } = useGamesContext();
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<string>("Popularity_DESC");
  const [gameDetails, setGameDetails] = useState<{
    gameId: number;
    name: string;
    about: string;
    categories: { id: number; description: string }[];
    publishers: string[];
    recommendations: { total: number };
    screenShots: {
      id: number;
      path_full: string;
      path_thumbnail: string;
    }[];
    steam_appid: number;
  } | null>(null);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [selectedOs, setSelectedOs] = useState<string>("win");

  const fetchGames = useCallback(
    (tags: number[], sortBy: string, selectedOs: string) => {
      let cancelled = false;
      let start = 0;
      const count = 100;
      const tagsQuery = tags.length
        ? encodeURIComponent(tags.join(","))
        : undefined;

      const fetchPage = async () => {
        if (cancelled) return;

        const data = await fetchSteamGames(
          selectedOs,
          start,
          count,
          tagsQuery,
          sortBy
        );
        if (!data || data.length === 0) return;
        setLoading(false);
        if (!cancelled) {
          setGames((prev) => [...prev, ...data]);
          start += count;
          await fetchPage();
        }
      };

      setGames([]);
      setLoading(true);

      fetchPage().finally(() => {
        if (!cancelled) setLoading(false);
      });

      return () => {
        cancelled = true;
      };
    },
    [setGames]
  );

  useEffect(() => {
    const cancel = fetchGames(selectedTags, sortBy, selectedOs);
    return () => cancel();
  }, [selectedTags, sortBy, selectedOs, fetchGames]);

  const handleCheckboxChange = (tagId: number) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };
  console.log(games);
  const getGameDetails = async (appId: number) => {
    console.log("the function called");
    setGameDetails(null);
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const data = (await fetchGameDetails(appId)) as any;
    console.log(data);
    if (data) {
      setGameDetails({
        gameId: appId,
        name: data.name,
        about: data.about_the_game,
        categories: data.categories,
        publishers: data.publishers,
        recommendations: data.recommendations,
        screenShots: data.screenshots,
        steam_appid: data.steam_appid,
      });
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailsOpen(false);
        setGameDetails(null);
      }
    };

    if (detailsOpen) {
      // lock background scroll
      document.body.style.overflow = "hidden";
      // listen for ESC
      window.addEventListener("keydown", handleEsc);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [detailsOpen]);

  return (
    <div className="flex flex-col text-white min-h-[100vh] bg-[#1c2133] items-center w-full overflow-hidden">
      {/* Filter checkboxes */}
      <div className="p-8 flex flex-col gap-8">
        <img
          src={"/1758312460783s67lobf2l.png"}
          alt="logo"
          className="w-[250px]"
        ></img>
        <div className="flex flex-col gap-4">
          <p className="text-[22px]">Genres</p>
          <div className="mb-4 flex flex-wrap gap-4">
            {steamTags.map((filter, index) => (
              <label
                key={index}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  className="
    w-5 h-5
    appearance-none
    rounded
    border-2 border-gray-400
    bg-[#474f6b] cursor-pointer
    checked:bg-[#8badc0]
    transition-colors
  "
                  type="checkbox"
                  checked={selectedTags.includes(filter.id)}
                  onChange={() => handleCheckboxChange(filter.id)}
                />
                {filter.genre}
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[22px]">Platform:</p>
          <div className="mb-4 flex flex-wrap gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                className="
    w-5 h-5
    appearance-none
    rounded-full
    border-2 border-gray-400
    bg-[#474f6b] cursor-pointer
    checked:bg-[#8badc0]
    transition-colors
  "
                type="checkbox"
                checked={selectedOs === "win"}
                onChange={() => setSelectedOs("win")}
              />
              Windows
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                className="
    w-5 h-5 cursor-pointer
    appearance-none
    rounded-full
    border-2 border-gray-400
    bg-[#474f6b]
    checked:bg-[#8badc0]
    transition-colors
  "
                type="checkbox"
                checked={selectedOs === "mac"}
                onChange={() => setSelectedOs("mac")}
              />
              MacOs
            </label>
          </div>
        </div>
        <div className="mb-4">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border bg-[#474f6b] rounded p-1"
          >
            {sortOptions.map((opt, index) => (
              <option
                key={index}
                value={opt.value}
                className="bg-[#474f6b] text-white"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {loading || !games ? (
          <p>Loading games...</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-7">
            {games.map((game, index) => (
              <div
                key={index}
                className="rounded-lg cursor-pointer bg-[#474f6b] shadow-md hover:filter hover:brightness-75 transition duration-200"
                onClick={() => {
                  if (game.id) {
                    setDetailsOpen(true);
                    getGameDetails(game.id);
                  }
                }}
              >
                <img
                  src={game.logo}
                  alt={game.name}
                  className="h-auto w-full object-contain"
                />
                <div className="p-2">
                  <h3 className="text-sm font-semibold">{game.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <GameDetailsModal
        open={detailsOpen}
        gameDetails={gameDetails}
        onClose={() => {
          setDetailsOpen(false);
          setGameDetails(null);
        }}
      />
    </div>
  );
}

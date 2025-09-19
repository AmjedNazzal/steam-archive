import { memo, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import Link from "next/link";

interface GameDetailsModalProps {
  open: boolean;
  gameDetails: {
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
  } | null;
  onClose: () => void;
}

const GameDetailsModal = ({
  open,
  gameDetails,
  onClose,
}: GameDetailsModalProps) => {
  useEffect(() => {
    console.log("re-rendered");
  }, []);
  if (!open || !gameDetails) return null;

  return (
    <div
      onClick={onClose}
      className="fixed z-10 flex w-full h-[100vh] items-center justify-center bg-gray-500/70"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[80%] p-8 h-[80%] bg-gray-900 overflow-y-auto text-white"
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <p className="text-[42px] font-bold">
              {gameDetails?.name ? gameDetails.name : ""}
            </p>
            {gameDetails.publishers && gameDetails.publishers.length && (
              <div className="flex gap-4 flex-wrap">
                <p>Publisher: </p>
                <div className="flex gap-2">
                  {gameDetails.publishers.map((pub, index) => (
                    <p key={index}>{pub}</p>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 flex-wrap">
              {gameDetails?.categories?.map((cat) => (
                <p
                  key={cat.id}
                  className="px-4 py-2 bg-black rounded-md text-white"
                >
                  {cat.description ? cat.description : ""}
                </p>
              ))}
            </div>
          </div>
          <p className="bg-yellow-600 w-fit rounded-md px-4 py-2">
            <span>Recommended: </span>
            <span>
              {gameDetails?.recommendations?.total
                ? gameDetails?.recommendations?.total
                : 0}
            </span>
          </p>
          <Link
            target="/blank"
            className="text-blue-300"
            href={`https://store.steampowered.com/app/${
              gameDetails?.steam_appid ? gameDetails.steam_appid : ""
            }`}
          >
            View in Steam store
          </Link>
          <div
            className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: gameDetails.about || "<div/>",
            }}
          />
          {gameDetails?.screenShots && gameDetails.screenShots.length && (
            <div className="pt-8 flex flex-col w-full overflow-hidden gap-8">
              <p className="text-[24px] font-bold">Gallery</p>
              <Swiper
                navigation={true}
                modules={[Navigation]}
                className="mySwiper"
              >
                {gameDetails.screenShots.map((screenshot, index) => (
                  <SwiperSlide key={index}>
                    <img
                      src={screenshot?.path_full ? screenshot?.path_full : "/"}
                      alt={screenshot.id ? screenshot.id.toString() : ""}
                      className="h-auto w-full object-contain"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const areEqual = (prev: GameDetailsModalProps, next: GameDetailsModalProps) => {
  // only re-render if open state or gameDetails object reference changes
  return prev.open === next.open && prev.gameDetails === next.gameDetails;
};

export default memo(GameDetailsModal, areEqual);

"use server";

export async function fetchSteamGames(
  selectedOs: string,
  start: number,
  count: number,
  tagsQuery?: string | null,
  sortBy?: string | null
) {
  let url = `https://store.steampowered.com/search/results/?os=${selectedOs}&json=1&start=${start}&count=${count}&supportedlang=english&ndl=1`;
  if (tagsQuery) url += `&tags=${tagsQuery}`;
  if (sortBy) url += `&sort_by=${sortBy}`;

  console.log("the url: ", url);
  console.log("the tags: ", tagsQuery);
  const res = await fetch(url);
  const data = await res.json();
  console.log("the data: ", data);
  const results: { name: string; logo: string; id: number | undefined }[] = (
    data.items || []
  ).map((item: { name: string; logo: string; id: number }) => {
    const match = item.logo.match(/apps\/(\d+)\//);
    const id = match ? Number(match[1]) : undefined;
    return {
      id,
      name: item.name,
      logo: item.logo,
    };
  });

  if (results.length === 0) return null;

  return results;
}

export async function fetchGameDetails(appId: number) {
  const url = `https://store.steampowered.com/api/appdetails?appids=${appId}`;
  const res = await fetch(url);
  const json = await res.json();

  const firstItem = Object.values(json)[0] as {
    success: boolean;
    data?: unknown;
  };

  if (!firstItem?.success) return null;

  return firstItem.data;
}

export interface BeholdPost {
  id: string;
  timestamp: string;
  permalink: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  prunedCaption?: string;
  caption?: string;
  altText?: string;
  sizes?: { medium?: { mediaUrl: string; width: number; height: number } };
}

async function fetchPosts(): Promise<BeholdPost[]> {
  const feedUrl = import.meta.env.BEHOLD_FEED_URL;
  if (!feedUrl) {
    console.warn("Behold feed: falta la variable BEHOLD_FEED_URL");
    return [];
  }
  try {
    const response = await fetch(feedUrl);
    if (!response.ok) {
      console.warn(`Behold feed: HTTP ${response.status}`);
      return [];
    }
    const data = await response.json();
    return (data.posts ?? []).filter(
      (post: BeholdPost) => post.sizes?.medium?.mediaUrl,
    );
  } catch (error) {
    console.warn("Behold feed: no se pudo obtener el feed", error);
    return [];
  }
}

// Una sola petición por build, compartida por todas las páginas
let cached: Promise<BeholdPost[]> | undefined;
export function getInstagramPosts(): Promise<BeholdPost[]> {
  cached ??= fetchPosts();
  return cached;
}

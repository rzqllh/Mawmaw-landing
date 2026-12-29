const IMAGE_HOSTS = new Set(["images.unsplash.com","mowilex.com","res.cloudinary.com"]);

// Keep this contract aligned with Next's image remotePatterns.
export function isSupportedImageUrl(value:string):boolean {
  const trimmed=value.trim();
  if(!trimmed||/[\\\r\n\t]/.test(trimmed))return false;
  if(trimmed.startsWith("/")&&!trimmed.startsWith("//")){
    try{
      const url=new URL(trimmed,"https://mawmaw.internal");
      return url.origin==="https://mawmaw.internal"&&/\.(?:avif|webp|png|jpe?g|gif|svg|ico)$/i.test(url.pathname);
    }catch{return false;}
  }
  try{
    const url=new URL(trimmed);
    return url.protocol==="https:"&&!url.username&&!url.password&&!url.port&&IMAGE_HOSTS.has(url.hostname);
  }catch{return false;}
}

export function isWebUrl(value:string):boolean {
  try{
    const url=new URL(value.trim());
    return ["http:","https:"].includes(url.protocol)&&Boolean(url.hostname)&&!url.username&&!url.password;
  }catch{return false;}
}

type Credit = {
  source: "Unsplash";
  photographer: string;
  sourceUrl: string;
  illustrative: true;
};

const credits: Record<string, Pick<Credit, "photographer" | "sourceUrl">> = {
  "/images/portfolio/office.webp": {
    photographer: "Pyx Photography",
    sourceUrl: "https://unsplash.com/photos/a-conference-room-with-a-table-and-chairs-M3rcCL17_1w",
  },
  "/images/portfolio/kitchen.webp": {
    photographer: "Clay Banks",
    sourceUrl: "https://unsplash.com/photos/modern-kitchen-with-wood-cabinets-xuq5LucyvNM",
  },
  "/images/portfolio/bedroom.webp": {
    photographer: "Lisa Anna",
    sourceUrl: "https://unsplash.com/photos/a-bedroom-with-a-bed-and-a-plant-in-the-corner-oqEFUZcAfQQ",
  },
  "/images/portfolio/space.webp": {
    photographer: "Sebastian Schuster",
    sourceUrl: "https://unsplash.com/photos/space-shuttle-discovery-with-astronaut-and-satellite-display-6qiNp11k6NE",
  },
  "/images/portfolio/clinic.webp": {
    photographer: "Adhitya Sibikumar",
    sourceUrl: "https://unsplash.com/photos/three-red-chairs-in-a-waiting-room-by-window-2d3cHa8RMSY",
  },
  "/images/portfolio/living.webp": {
    photographer: "Franco Debartolo",
    sourceUrl: "https://unsplash.com/photos/a-modern-living-room-with-a-brown-leather-sofa-Q07PAFaPkB0",
  },
};

function localCredit(src: string) {
  try {
    const url = new URL(src, "https://mawmaw.internal");
    return url.origin === "https://mawmaw.internal" ? credits[url.pathname] : undefined;
  } catch {
    return undefined;
  }
}

// The same photo can appear as a project, service or article cover. Only project
// gallery records carry an attribution field, so retain the bundled source here.
export function illustrationCredit(image: { src: string; attribution?: Credit }): Credit | undefined {
  if (image.attribution) return image.attribution;
  const credit = localCredit(image.src);
  return credit && { ...credit, source: "Unsplash", illustrative: true };
}

export function isIllustrativeImage(image: {src:string; attribution?:{illustrative?:boolean}}): boolean {
  if (image.attribution?.illustrative || localCredit(image.src)) return true;
  try {
    const url = new URL(image.src);
    return url.protocol === "https:" && url.hostname === "images.unsplash.com" && !url.username && !url.password && !url.port;
  } catch {
    return false;
  }
}

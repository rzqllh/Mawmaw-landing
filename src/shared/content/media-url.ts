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

// These six bundled photos are the credited illustration assets imported with the concept portfolio.
const PORTFOLIO_ILLUSTRATIONS = new Set(["office","kitchen","bedroom","space","clinic","living"].map(name => `/images/portfolio/${name}.webp`));

export function isIllustrativeImage(image: {src:string;attribution?:{illustrative?:boolean}}): boolean {
  if (image.attribution?.illustrative === true) return true;
  try {
    const url = new URL(image.src, "https://mawmaw.internal");
    if (url.origin === "https://mawmaw.internal") return PORTFOLIO_ILLUSTRATIONS.has(url.pathname);
    return url.protocol === "https:" && url.hostname === "images.unsplash.com" && !url.username && !url.password && !url.port;
  } catch {
    return false;
  }
}

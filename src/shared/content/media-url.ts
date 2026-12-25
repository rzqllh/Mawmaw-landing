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

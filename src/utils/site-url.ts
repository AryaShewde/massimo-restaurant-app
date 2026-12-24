const fallbackSiteUrl = "https://massimo-restaurant-app.aryashewde4.workers.dev";
const configuredSiteUrl = process.env.NEXTAUTH_URL?.trim();

export const siteUrl = new URL(configuredSiteUrl || fallbackSiteUrl);
if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") {
  throw new Error("NEXTAUTH_URL must use HTTP or HTTPS.");
}
siteUrl.pathname = "/";
siteUrl.search = "";
siteUrl.hash = "";

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();

export const absoluteImageUrl = (image: string) => {
  try {
    const url = new URL(image, siteUrl);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

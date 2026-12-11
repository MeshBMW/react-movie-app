const IMAGE_BASE = "https://image.tmdb.org/t/p";

// Cap mobile downloads even on phones with a very high device pixel ratio.
function ResponsiveMediaImage({ path, horizontal = false, sizes, ...props }) {
  if (!path) return <img {...props} src="/images/no-movie.png" />;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = (size) => `${IMAGE_BASE}/${size}${normalizedPath}`;
  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet={horizontal ? url("w300") : `${url("w185")} 1x, ${url("w342")} 2x`}
      />
      <img
        {...props}
        src={url("w500")}
        srcSet={horizontal
          ? `${url("w300")} 300w, ${url("w780")} 780w, ${url("w1280")} 1280w`
          : `${url("w185")} 185w, ${url("w342")} 342w, ${url("w500")} 500w`}
        sizes={sizes || (horizontal
          ? "(max-width: 1023px) 360px, 340px"
          : "(max-width: 767px) 190px, (max-width: 1023px) 210px, 230px")}
      />
    </picture>
  );
}
export default ResponsiveMediaImage;

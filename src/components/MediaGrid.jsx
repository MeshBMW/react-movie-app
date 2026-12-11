import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MediaCard from "./MediaCard.jsx";
import MovieCardSkeleton from "../utils/MovieCardSkeleton.jsx";
import { useLanguage } from "../context/language-context.js";

function MediaGrid({ title, items, mediaType, exploreType, exploreGenre, isLoading, errorMessage, cardLayout="poster" }) {
  const { t } = useLanguage();
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = () => {
    if (window.matchMedia("(max-width: 639px)").matches) return;
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  // Recheck whenever the row's content changes (new items loaded) or the window resizes
  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [items]);

  const scrollByPage = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: el.clientWidth * 0.8 * direction, behavior: "smooth" });
  };

  const heading = (
    <h2>
      {title} <span className="chevron">›</span>
    </h2>
  );

  return (
    <section className={cardLayout === "horizontal" ? "all-movies all-movies-horizontal" : "all-movies"}>
      <div className='paragraph'>
        {exploreType ? <Link to={`/explore/${exploreType}${exploreGenre ? `?genre=${encodeURIComponent(exploreGenre)}` : ""}`}>{heading}</Link> : heading}
      </div>

      {isLoading ? (
        <ul>
          {Array.from({ length: 10 }).map((_, i) => <MovieCardSkeleton key={i} />)}
        </ul>
      ) : errorMessage ? (
        <p className="text-red-500 flex-c-c">{errorMessage}</p>
      ) : (
        <div className="scroll-row">
          {canScrollLeft && (
            <button
              type="button"
              className="scroll-arrow scroll-arrow-left"
              onClick={() => scrollByPage(-1)}
              aria-label={t("common.scrollLeft")}
            >
              ‹
            </button>
          )}

          <ul ref={scrollRef} onScroll={updateScrollButtons}>
            {items.map((item) => (
              <MediaCard
                key={item.id}
                media={item}
                mediaType={mediaType ?? item.media_type}
                layout={cardLayout}
              />
            ))}
          </ul>

          {canScrollRight && (
            <button
              type="button"
              className="scroll-arrow scroll-arrow-right"
              onClick={() => scrollByPage(1)}
              aria-label={t("common.scrollRight")}
            >
              ›
            </button>
          )}
        </div>
      )}
    </section>
  )
}
export default MediaGrid
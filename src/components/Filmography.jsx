import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { films } from "../data/content.js";

export default function Filmography({ limit = films.length }) {
  return (
    <div className="filmography">
      {films.slice(0, limit).map((film, index) => (
        <details className="film-row" key={film.title}>
          <summary>
            <span className="film-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="film-title">{film.title}</span>
            <span className="film-year">{film.year || "Selected credit"}</span>
            <Plus className="film-expand-icon" size={22} aria-hidden="true" />
          </summary>
          <div className="film-details">
            <p>
              Request screening access and available project notes for this Excel Media
              credit.
            </p>
            <Link
              className="text-link"
              to={`/contact?request=screener&project=${encodeURIComponent(film.title)}#contact-form`}
            >
              Request a screener link <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </details>
      ))}
    </div>
  );
}

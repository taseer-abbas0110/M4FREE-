const form = document.querySelector("form");
const searchInput = document.querySelector("input");
const movieContainer = document.querySelector(".movie-container");

async function createMovieCard(movie) {
    if (!movie.poster_path) return;

    const div = document.createElement("div");
    div.classList.add("movie-card");

    movieContainer.appendChild(div);

    try {
        const response = await fetch(`/api/movie/${movie.id}`);
        const movieDetails = await response.json();

        div.innerHTML = `
            <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}">
            <div class="movie-info">
                <h2>${movie.title}</h2>
                <p>
                    ${movie.release_date ? movie.release_date.slice(0, 4) : "N/A"}
                    • ⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
                    • ${movieDetails.runtime || "N/A"}min
                </p>
            </div>
        `;

        div.addEventListener("click", () => {
            if (movieDetails.imdb_id) {
                window.open(
                    `https://vidsrc.win/watch/${movieDetails.imdb_id}/`,
                    "_blank"
                );
            } else {
                alert("Movie not available!");
            }
        });
    } catch (error) {
        console.error("Movie details error:", error);
        div.remove();
    }
}

async function loadHomeMovies() {
    try {
        const response = await fetch("/api/popular");
        const data = await response.json();

        movieContainer.innerHTML = "";

        if (data.results) {
            data.results.slice(0, 6).forEach(createMovieCard);
        }
    } catch (error) {
        console.error("Home movies error:", error);
    }
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const searchValue = searchInput.value.trim();

    if (!searchValue) {
        loadHomeMovies();
        return;
    }

    try {
        const response = await fetch(
            `/api/search?query=${encodeURIComponent(searchValue)}`
        );

        const data = await response.json();

        movieContainer.innerHTML = "";

        if (!data.results || data.results.length === 0) {
            movieContainer.innerHTML = "<p>No movies found.</p>";
            return;
        }

        data.results.slice(0, 6).forEach(createMovieCard);
    } catch (error) {
        console.error("Search error:", error);
    }
});

loadHomeMovies();


const form = document.querySelector(".search-form");
const searchInput = document.querySelector('input[name="search"]');
const searchButton = form.querySelector("button");
const movieContainer = document.querySelector(".movie-container");

function showLoading(message = "Searching for movies...") {
    movieContainer.innerHTML = `
        <div class="loading-message">
            <div class="loading-spinner"></div>
            ${message}
        </div>
    `;
}

function scrollToMovies() {
    setTimeout(() => {
        const top =
            movieContainer.getBoundingClientRect().top +
            window.scrollY -
            85;

        window.scrollTo({
            top: top,
            behavior: "smooth"
        });
    }, 100);
}

async function createMovieCard(movie) {
    if (!movie.poster_path) return;

    const div = document.createElement("div");
    div.classList.add("movie-card");

    movieContainer.appendChild(div);

    try {
        const response = await fetch(`/api/movie/${movie.id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch movie details");
        }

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
    showLoading("Loading popular movies...");

    try {
        const response = await fetch("/api/popular");

        if (!response.ok) {
            throw new Error("Failed to fetch popular movies");
        }

        const data = await response.json();

        movieContainer.innerHTML = "";

        if (data.results) {
            await Promise.all(
                data.results.slice(0, 6).map(createMovieCard)
            );
        }

    } catch (error) {
        console.error("Home movies error:", error);

        movieContainer.innerHTML =
            "<p class='loading-message'>Unable to load movies. Please try again.</p>";
    }
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const searchValue = searchInput.value.trim();

    if (!searchValue) {
        await loadHomeMovies();
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    showLoading();

    try {
        const response = await fetch(
            `/api/search?query=${encodeURIComponent(searchValue)}`
        );

        if (!response.ok) {
            throw new Error("Movie search failed");
        }

        const data = await response.json();

        movieContainer.innerHTML = "";

        if (!data.results || data.results.length === 0) {
            movieContainer.innerHTML =
                "<p class='loading-message'>No movies found. Try another search.</p>";

            scrollToMovies();
            return;
        }

        await Promise.all(
            data.results.slice(0, 6).map(createMovieCard)
        );

        scrollToMovies();

    } catch (error) {
        console.error("Search error:", error);

        movieContainer.innerHTML =
            "<p class='loading-message'>Something went wrong. Please try again.</p>";

        scrollToMovies();

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
});

loadHomeMovies();

const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(express.static("public"));

app.get("/api/popular", async (req, res) => {
    try {
        const response = await fetch(
            `https://api.themoviedb.org/3/movie/popular?api_key=${process.env.TMDB_API_KEY}&language=en-US&page=1`
        );

        const data = await response.json();

        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch movies" });
    }
});

app.get("/api/search", async (req, res) => {
    try {
        const query = req.query.query;

        const response = await fetch(
            `https://api.themoviedb.org/3/search/movie?api_key=${process.env.TMDB_API_KEY}&query=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Failed to search movies" });
    }
});

app.get("/api/movie/:id", async (req, res) => {
    try {
        const response = await fetch(
            `https://api.themoviedb.org/3/movie/${req.params.id}?api_key=${process.env.TMDB_API_KEY}`
        );

        const data = await response.json();

        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch movie details" });
    }
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});

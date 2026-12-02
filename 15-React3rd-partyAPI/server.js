const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const app = express();
app.use(cors());
app.use(express.json());
app.use(
  "/images",
  express.static(path.join(__dirname, "../14-BasicReact/public/images")),
);
mongoose.connect(
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/starWarsMovies",
);
const movieSchema = new mongoose.Schema({
  episode: String,
  title: String,
  year: Number,
  poster: String,
  character: { name: String, affiliation: String, image: String, bio: String },
});
const commentSchema = new mongoose.Schema({
  movieId: mongoose.Schema.Types.ObjectId,
  name: String,
  comment: String,
});
const Movie = mongoose.model("Movie", movieSchema);
const Comment = mongoose.model("Comment", commentSchema);
const movies = [
  [
    "1",
    "The phantom menace",
    1999,
    "SW1-The_phantom_menace.jpg",
    "Qui-Gon Jinn",
    "Jedi",
    "Qui-Gon_Jinn.png",
  ],
  [
    "2",
    "Attack of the clones",
    2002,
    "SW2-Attack_of_the_Clones.jpg",
    "Obi-wan Kenobi",
    "Jedi",
    "Obi-wan_Kenobi.jpg",
  ],
  [
    "3",
    "Revenge of the Sith",
    2005,
    "SW3-Revenge_of_the_sith.jpg",
    "Anakin Skywalker",
    "Sith",
    "Anakin_Skywalker.png",
  ],
  [
    "4",
    "A new hope",
    1977,
    "SW4-A_new_hope.jpg",
    "Leia Organa",
    "Rebellion",
    "Leia_Organa.jpeg",
  ],
  [
    "5",
    "The empire strikes back",
    1980,
    "SW5-The_empire_strikes_back.jpg",
    "Darth Vader",
    "Empire",
    "Darth_Vader.jpeg",
  ],
  [
    "6",
    "The return of the Jedi",
    1983,
    "SW6-The_return_of_the_jedi.jpg",
    "Luke Skywalker",
    "Jedi",
    "Luke_Skywalker.jpeg",
  ],
];
async function seed() {
  if (await Movie.countDocuments()) return;
  await Movie.insertMany(
    movies.map(([episode, title, year, poster, name, affiliation, image]) => ({
      episode,
      title,
      year,
      poster,
      character: {
        name,
        affiliation,
        image,
        bio: `${name} is the prominent character in ${title}.`,
      },
    })),
  );
}
app.get("/api/movies", async (req, res) => res.json(await Movie.find()));
app.get("/api/movies/:id", async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.sendStatus(404);
  res.json(movie);
});
app.get("/api/movies/:id/comments", async (req, res) =>
  res.json(await Comment.find({ movieId: req.params.id })),
);
app.post("/api/movies/:id/comments", async (req, res) => {
  if (!req.body.name || !req.body.comment)
    return res.status(400).json({ error: "Name and comment are required" });
  res
    .status(201)
    .json(
      await Comment.create({
        movieId: req.params.id,
        name: req.body.name,
        comment: req.body.comment,
      }),
    );
});
mongoose.connection.once("open", () =>
  seed().then(() => app.listen(3001, () => console.log("API on port 3001"))),
);

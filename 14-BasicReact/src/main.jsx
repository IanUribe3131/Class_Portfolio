"use client";
import { useState } from "react";
import movies from "./data";

export default function App() {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [scores, setScores] = useState(() => movies.map(() => 0));
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const changeScore = (index, amount) =>
    setScores(scores.map((score, i) => (i === index ? score + amount : score)));
  const addComment = (event) => {
    event.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    setComments([...comments, { movie: selectedMovie.episode, name, comment }]);
    setName("");
    setComment("");
  };
  return (
    <main>
      <h1>Star Wars movies</h1>
      <section className="cards">
        {movies.map((movie, index) => (
          <article className="card" key={movie.episode}>
            <div
              className={`poster ${["Sith", "Empire"].includes(movie.best_character.affiliation) ? "evil" : "good"}`}
            >
              <img
                className="movie-image"
                src={`/images/${movie.poster}`}
                alt={movie.title}
              />
              <img
                className="affiliation-image"
                src={`/images/${movie.best_character.affiliation.toLowerCase().includes("rebel") ? "rebel" : movie.best_character.affiliation.toLowerCase()}.png`}
                alt={`${movie.best_character.affiliation} affiliation`}
              />
            </div>
            <h2>{movie.title}</h2>
            <p>{movie.year}</p>
            <button onClick={() => setSelectedMovie(movie)}>More...</button>
            <div>
              <button onClick={() => changeScore(index, 1)}>Like</button>
              <button onClick={() => changeScore(index, -1)}>Dislike</button>
              <span> Score: {scores[index]}</span>
            </div>
          </article>
        ))}
      </section>
      {selectedMovie && (
        <section className="details">
          <img
            src={`/images/${selectedMovie.best_character.name === "Obi-wan Kenobi" ? "Obi-wan_Kenobi.jpg" : selectedMovie.best_character.image}`}
            alt={selectedMovie.best_character.name}
          />
          <div>
            <h2>{selectedMovie.best_character.name}</h2>
            <p>{selectedMovie.best_character.bio}</p>
            <h3>Comments</h3>
            {comments
              .filter((item) => item.movie === selectedMovie.episode)
              .map((item, index) => (
                <p key={index}>
                  <strong>{item.name}:</strong> {item.comment}
                </p>
              ))}
            <form onSubmit={addComment}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Your comment"
                required
              />
              <button>Add comment</button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}

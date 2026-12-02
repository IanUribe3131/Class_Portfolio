"use client";
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
const api = "http://localhost:3001/api";
const imageUrl = "http://localhost:3001/images/";
function Movies() {
  const [movies, setMovies] = useState([]),
    [scores, setScores] = useState({});
  useEffect(() => {
    fetch(`${api}/movies`)
      .then((r) => r.json())
      .then(setMovies);
  }, []);
  const score = (id, n) =>
    setScores({ ...scores, [id]: (scores[id] || 0) + n });
  return (
    <Container className="py-4">
      <h1>Star Wars movies</h1>
      <Row>
        {movies.map((movie) => (
          <Col md={4} className="mb-3" key={movie._id}>
            <Card>
              <Card.Img variant="top" src={imageUrl + movie.poster} />
              <Card.Body>
                <Card.Title>{movie.title}</Card.Title>
                <Card.Text>{movie.year}</Card.Text>
                <Button as={Link} to={`/movies/${movie._id}`}>
                  More...
                </Button>{" "}
                <Button variant="success" onClick={() => score(movie._id, 1)}>
                  Like
                </Button>{" "}
                <Button variant="danger" onClick={() => score(movie._id, -1)}>
                  Dislike
                </Button>
                <p className="mt-2">Score: {scores[movie._id] || 0}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null),
    [comments, setComments] = useState([]),
    [name, setName] = useState(""),
    [comment, setComment] = useState("");
  useEffect(() => {
    fetch(`${api}/movies/${id}`)
      .then((r) => r.json())
      .then(setMovie);
    fetch(`${api}/movies/${id}/comments`)
      .then((r) => r.json())
      .then(setComments);
  }, [id]);
  const submit = async (e) => {
    e.preventDefault();
    const response = await fetch(`${api}/movies/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, comment }),
    });
    setComments([...comments, await response.json()]);
    setName("");
    setComment("");
  };
  if (!movie) return <Container>Loading...</Container>;
  return (
    <Container className="py-4">
      <Button as={Link} to="/" variant="secondary">
        Back
      </Button>
      <Row className="mt-3">
        <Col md={4}>
          <img className="img-fluid" src={imageUrl + movie.character.image} />
        </Col>
        <Col>
          <h1>{movie.character.name}</h1>
          <p>{movie.character.bio}</p>
          <h2>Comments</h2>
          {comments.map((c) => (
            <p key={c._id}>
              <strong>{c.name}:</strong> {c.comment}
            </p>
          ))}
          <Form onSubmit={submit}>
            <Form.Control
              className="mb-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
            <Form.Control
              className="mb-2"
              as="textarea"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Your comment"
              required
            />
            <Button type="submit">Save comment</Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Movies />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

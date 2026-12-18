import express, { json } from "express";
import cors from "cors";
import pool from "./db.js";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.post("/api/face", async (req, res) => {
  const { name, image } = req.body;
  const faceVectorString = JSON.stringify(image);
  const response = await pool.query(
    "INSERT INTO users (name, face_encoding) VALUES ($1, $2) RETURNING *",
    [name, faceVectorString],
  );

  res.json({ message: response.rows[0] });
});

app.get("/api/face", async (req, res) => {
  const response = await pool.query("SELECT * FROM users");
  res.json({ message: response.rows[0] });
});

app.post("/api/recognize", async (req, res) => {
  const faceEmbeddings = req.body.image;
  const response = await pool.query(
    "SELECT id,name,face_encoding <-> $1 AS distance FROM users  ORDER BY face_encoding <-> $1 ASC LIMIT 1",
    [JSON.stringify(faceEmbeddings)],
  );
  const match = response.rows[0];
  if (match.distance > 6) {
    console.log(`${match.distance}`);
    res.json({ message: "Not found face" });
  } else {
    console.log(match);
    res.json({ message: match });
  }
});

app.listen(PORT, () => {
  console.log(`listening on Port ${PORT}`);
});

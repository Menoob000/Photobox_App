import React, { useRef, useState, useEffect } from "react";
import { Human } from "@vladmandic/human";
const FaceStoring = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiReady, setIsAiReady] = useState(false);

  const humanConfig = {
    modelBasePath: "https://vladmandic.github.io/human/models/",
    face: {
      enabled: true,
      detector: { return: true },
      description: { enabled: true },
    },
    body: { enabled: false },
    hand: { enabled: false },
    object: { enabled: false },
  };
  const humanRef = useRef(new Human(humanConfig));

  function handleNameChange(e) {
    setName(e.target.value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { name: name, image: image };
    console.log("Ready for the database:", payload);
    setName("");
    await fetch("http://localhost:3000/api/face", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  async function takeSnapshot() {
    if (videoRef.current && canvasRef.current) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      const ctx = canvasRef.current.getContext("2d");

      // Stamp the video frame onto the visible canvas
      ctx.drawImage(videoRef.current, 0, 0);
      const result = await humanRef.current.detect(videoRef.current);
      // const base64Image = canvasRef.current.toDataURL("image/jpeg");
      if (result.face.length > 0) {
        const faceVector = result.face[0].embedding;
        console.log(typeof faceVector);
        setImage(Array.from(faceVector));
        console.log("Success! Face embedding extracted:", faceVector);
      } else {
        console.log("No face detected. Please try again.");
      }
    }
  }

  useEffect(() => {
    const cameraSetup = async () => {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        await humanRef.current.load();
        setIsAiReady(true);
        if (videoRef.current) {
          videoRef.current.srcObject = videoStream;
        }
      } catch (err) {
        console.error(err.message);
      }
    };
    cameraSetup();
  }, []);

  return (
    <div className="flex flex-col">
      <h1>Hi</h1>
      <div className="flex">
        <video ref={videoRef} autoPlay></video>
        <canvas ref={canvasRef}></canvas>
      </div>
      <button onClick={takeSnapshot}>Take Photo</button>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name ">Name</label>
        <input type="text" id="name" onChange={handleNameChange} value={name} />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
};

export default FaceStoring;

import React, { useState, useRef, useEffect } from "react";
import { Human } from "@vladmandic/human";

const CanvasVideo = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const faceVectorRef = useRef(null);
  const faceBoxRef = useRef(null);
  const [name, setName] = useState("");
  const recognizedNameRef = useRef("");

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

  useEffect(() => {
    const intervalId = setInterval(() => {
      const handleRecognize = async () => {
        if (faceVectorRef.current) {
          console.log(faceVectorRef.current);
          const payload = { image: Array.from(faceVectorRef.current) };
          const request = await fetch("http://localhost:3000/api/recognize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await request.json();
          const name = data.message.name;
          setName(name);
          recognizedNameRef.current = name;
          console.log(recognizedNameRef.current);
        }
      };
      handleRecognize();
    }, 10000);
    return () => {
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const setupCamera = async () => {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = videoStream;
        }

        const drawFrame = async () => {
          if (canvasRef.current && videoRef.current) {
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            const ctx = canvasRef.current.getContext("2d");
            ctx.font = "bold 32px Arial";
            ctx.fillStyle = "blue";
            ctx.drawImage(videoRef.current, 0, 0);
            if (humanRef.current && videoRef.current.videoWidth > 0) {
              ctx.strokeStyle = "red";
              ctx.lineWidth = 10;
              if (faceBoxRef.current) {
                ctx.strokeRect(...faceBoxRef.current);
                if (recognizedNameRef.current.length > 0) {
                  ctx.fillText(
                    recognizedNameRef.current,
                    faceBoxRef.current[0],
                    faceBoxRef.current[1] - 20,
                  );
                }
              }
              const results = await humanRef.current.detect(videoRef.current);
              results.face.forEach((detection) => {
                faceBoxRef.current = detection.box;

                faceVectorRef.current = detection.embedding;
              });
            }
            requestAnimationFrame(drawFrame);
          }
        };
        drawFrame();
      } catch (err) {
        console.error(err.message);
      }
    };
    setupCamera();
  }, []);

  return (
    <div>
      <h1 className="">Hello World</h1>
      <video ref={videoRef} hidden autoPlay></video>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default CanvasVideo;

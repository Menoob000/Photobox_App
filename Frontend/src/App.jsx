import { BrowserRouter, Routes, Route, Link } from "react-router";
import CanvasVideo from "./components/CanvasVideo";
import FaceStoring from "./components/FaceStoring";

const App = () => {
  return (
    <BrowserRouter>
      <div>
        <nav className="flex gap-4 p-4">
          <Link to="/">Home</Link>
          <Link to="/photobox">Photobox</Link>
        </nav>
        <Routes>
          <Route path="/" element={<FaceStoring />} />
          <Route path="/photobox" element={<CanvasVideo />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;

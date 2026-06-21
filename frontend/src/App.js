import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import VillageLanding from "@/pages/VillageLanding";
import VillageV2 from "@/pages/VillageV2";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<VillageV2 />} />
          <Route path="/v2" element={<VillageV2 />} />
          <Route path="/v1" element={<VillageLanding />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;

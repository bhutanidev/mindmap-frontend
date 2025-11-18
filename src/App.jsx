import React, { useState } from "react";
import UploadForm from "./components/UploadForm";
import ConceptMap from "./components/ConceptMap";

export default function App() {
  const [docId, setDocId] = useState(null);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-700">
        🎓 Lecture → Concept Map Visualizer
      </h1>

      {!docId ? (
        <UploadForm onUpload={setDocId} />
      ) : (
        <ConceptMap docId={docId} onBack={() => setDocId(null)} />
      )}
    </div>
  );
}

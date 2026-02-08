import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface BruRequest {
  name: string;
  method: string;
  url: string;
  file_path: string;
}

function App() {
  const [requests, setRequests] = useState<BruRequest[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    invoke<BruRequest[]>("list_bru_requests", {
      collectionPath: "../pokeapi/PokeAPI/pokemon",
    })
      .then(setRequests)
      .catch((e) => setError(String(e)));
  }, []);

  return (
    <main className="container">
      <h1>Bruno Kicker</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Method</th>
            <th>Name</th>
            <th>URL</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req.file_path}>
              <td>{req.method}</td>
              <td>{req.name}</td>
              <td>{req.url}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

export default App;

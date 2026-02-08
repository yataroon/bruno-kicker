import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Alert, Badge, Container, Table, Tabs, Title } from "@mantine/core";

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
    <Container fluid p="md">
      <Title order={1} mb="md">
        Bruno Kicker
      </Title>
      {error && (
        <Alert color="red" mb="md">
          {error}
        </Alert>
      )}
      <Tabs defaultValue="pokemon">
        <Tabs.List>
          <Tabs.Tab value="pokemon">Pokemon</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="pokemon" pt="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Method</Table.Th>
                <Table.Th>Name</Table.Th>
                <Table.Th>URL</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {requests.map((req) => (
                <Table.Tr key={req.file_path}>
                  <Table.Td>
                    <Badge color="blue" variant="light">
                      {req.method}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{req.name}</Table.Td>
                  <Table.Td>{req.url}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}

export default App;

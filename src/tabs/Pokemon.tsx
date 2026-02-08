import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Badge, Button, Table } from "@mantine/core";

interface BruRequest {
  name: string;
  method: string;
  url: string;
  file_path: string;
}

interface PokemonProps {
  collectionPath: string;
}

function Pokemon({ collectionPath }: PokemonProps) {
  const [requests, setRequests] = useState<BruRequest[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    invoke<BruRequest[]>("list_bru_requests", {
      collectionPath,
    })
      .then(setRequests)
      .catch((e) => setError(String(e)));
  }, [collectionPath]);

  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }

  return (
    <Table striped highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Method</Table.Th>
          <Table.Th>Name</Table.Th>
          <Table.Th>URL</Table.Th>
          <Table.Th>Command</Table.Th>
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
            <Table.Td>
              <Button size="xs" variant="light">
                取得
              </Button>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}

export default Pokemon;

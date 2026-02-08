import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  ActionIcon,
  Alert,
  Badge,
  Container,
  Group,
  Modal,
  Table,
  Tabs,
  TextInput,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAdjustments } from "@tabler/icons-react";

interface BruRequest {
  name: string;
  method: string;
  url: string;
  file_path: string;
}

function App() {
  const [requests, setRequests] = useState<BruRequest[]>([]);
  const [error, setError] = useState("");
  const [collectionPath, setCollectionPath] = useState(
    "../pokeapi/PokeAPI/pokemon",
  );
  const [settingsOpened, { open: openSettings, close: closeSettings }] =
    useDisclosure(false);

  useEffect(() => {
    invoke<BruRequest[]>("list_bru_requests", {
      collectionPath,
    })
      .then(setRequests)
      .catch((e) => setError(String(e)));
  }, [collectionPath]);

  return (
    <Container fluid p="md">
      <Group justify="space-between" mb="md">
        <Title order={1}>Bruno Kicker</Title>
        <ActionIcon
          variant="filled"
          size="lg"
          aria-label="Settings"
          onClick={openSettings}
        >
          <IconAdjustments
            style={{ width: "70%", height: "70%" }}
            stroke={1.5}
          />
        </ActionIcon>
      </Group>
      <Modal opened={settingsOpened} onClose={closeSettings} title="Settings">
        <TextInput
          label="Collection Path"
          value={collectionPath}
          onChange={(e) => setCollectionPath(e.currentTarget.value)}
        />
      </Modal>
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

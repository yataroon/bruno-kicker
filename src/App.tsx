import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  ActionIcon,
  Alert,
  Container,
  Group,
  Modal,
  Select,
  Tabs,
  TextInput,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAdjustments } from "@tabler/icons-react";
import Pokemon from "./tabs/Pokemon";

function App() {
  const [error, setError] = useState("");
  const [collectionPath, setCollectionPath] = useState(
    "../pokeapi/PokeAPI/pokemon",
  );
  const [environments, setEnvironments] = useState<string[]>([]);
  const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
  const [settingsOpened, { open: openSettings, close: closeSettings }] =
    useDisclosure(false);

  useEffect(() => {
    invoke<string[]>("list_environments", {
      collectionPath,
    })
      .then((envs) => {
        setEnvironments(envs);
        if (envs.length > 0 && !selectedEnv) {
          setSelectedEnv(envs[0]);
        }
      })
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
          mb="md"
        />
        <Select
          label="Environment"
          data={environments}
          value={selectedEnv}
          onChange={setSelectedEnv}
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
          <Pokemon collectionPath={collectionPath} />
        </Tabs.Panel>
      </Tabs>
    </Container>
  );
}

export default App;

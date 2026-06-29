import { ActionPanel, Form, Action, showToast, Toast } from "@raycast/api";
import { LocalStorage } from "@raycast/api";
import * as fs from "fs";

interface Client {
  id: string;
  name: string;
  email: string;
  department: string;
  account: string;
  markets?: string[];
  brands?: string[];
}

export default function ImportClients() {
  const handleSubmit = async (values: { filePath: string }) => {
    try {
      if (!values.filePath) {
        showToast({
          style: Toast.Style.Failure,
          title: "Error",
          message: "Please provide a file path",
        });
        return;
      }

      const fileContent = fs.readFileSync(values.filePath, "utf-8");
      const importedClients: Client[] = JSON.parse(fileContent);

      // Validate structure
      if (!Array.isArray(importedClients)) {
        throw new Error("Invalid file format. Expected an array of clients.");
      }

      const stored = await LocalStorage.getItem<string>("clients");
      const existingClients: Client[] = stored ? JSON.parse(stored) : [];

      // Merge or replace
      const allClients = [...existingClients, ...importedClients];

      await LocalStorage.setItem("clients", JSON.stringify(allClients));

      showToast({
        style: Toast.Style.Success,
        title: "Import successful",
        message: `${importedClients.length} clients imported`,
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Import failed",
        message: String(error),
      });
    }
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Import Clients" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="filePath"
        title="File Path"
        placeholder="/path/to/clients.json"
        info="Path to JSON file containing clients array"
      />
    </Form>
  );
}

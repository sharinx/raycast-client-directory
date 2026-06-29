import { ActionPanel, List, Action, showToast, Toast } from "@raycast/api";
import { useState, useEffect } from "react";
import { LocalStorage } from "@raycast/api";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

interface Client {
  id: string;
  name: string;
  email: string;
  department: string;
  account: string;
  markets?: string[];
  brands?: string[];
}

export default function ExportClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const stored = await LocalStorage.getItem<string>("clients");
      if (stored) {
        setClients(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = async () => {
    try {
      const headers = ["Name", "Email", "Department", "Account", "Brands", "Markets"];
      const rows = clients.map((client) => [
        client.name,
        client.email,
        client.department,
        client.account,
        client.brands?.join("; ") || "",
        client.markets?.join("; ") || "",
      ]);

      const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");

      const filePath = path.join(os.homedir(), "Desktop", "clients.csv");
      fs.writeFileSync(filePath, csvContent);

      showToast({
        style: Toast.Style.Success,
        title: "Exported to CSV",
        message: `${clients.length} clients exported to Desktop/clients.csv`,
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Export failed",
        message: String(error),
      });
    }
  };

  const exportToJSON = async () => {
    try {
      const filePath = path.join(os.homedir(), "Desktop", "clients.json");
      fs.writeFileSync(filePath, JSON.stringify(clients, null, 2));

      showToast({
        style: Toast.Style.Success,
        title: "Exported to JSON",
        message: `${clients.length} clients exported to Desktop/clients.json`,
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Export failed",
        message: String(error),
      });
    }
  };

  return (
    <List isLoading={isLoading}>
      <List.Item
        title="Export as CSV"
        subtitle={`${clients.length} clients`}
        actions={
          <ActionPanel>
            <Action title="Export" onAction={exportToCSV} />
          </ActionPanel>
        }
      />
      <List.Item
        title="Export as JSON"
        subtitle={`${clients.length} clients`}
        actions={
          <ActionPanel>
            <Action title="Export" onAction={exportToJSON} />
          </ActionPanel>
        }
      />
    </List>
  );
}

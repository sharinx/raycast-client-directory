import { ActionPanel, Detail, List, Action, Icon, Clipboard, showToast, Toast, Form, Keyboard } from "@raycast/api";
import { useState, useEffect } from "react";
import { LocalStorage } from "@raycast/api";
import { preferences, parsePreference } from "./preferences";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface Client {
  id: string;
  name: string;
  email: string;
  department: string;
  account: string;
  markets?: string[];
  brands?: string[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_CLIENTS: Client[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.doe@example.com",
    department: "Sales",
    account: "PepsiCo",
    markets: ["US", "UK"],
    brands: ["Fanta"],
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane.smith@example.com",
    department: "Marketing",
    account: "Unilever",
    markets: ["UK"],
    brands: ["Dove"],
  },
];

// Parsed dropdown options from user preferences
const ACCOUNTS = parsePreference(preferences.accounts);
const DEPARTMENTS = parsePreference(preferences.departments);
const BRANDS = parsePreference(preferences.brands);
const MARKETS = parsePreference(preferences.markets).map((item) => ({
  value: item.value,
  label: `${item.label} (${item.value})`,
}));

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/** Avatar icons */
function generateAvatarUrl(name: string): string {
  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const colors = [
    "FF6B6B", // Coral Red
    "4ECDC4", // Teal
    "45B7D1", // Sky Blue
    "FFA07A", // Light Salmon
    "98D8C8", // Mint
    "F7DC6F", // Golden Yellow
    "BB8FCE", // Lavender
    "85C1E2", // Periwinkle
    "F8B88B", // Peach
    "A8D8EA", // Light Blue
  ];

  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  return `https://ui-avatars.com/api/?name=${initials}&background=${randomColor}&color=fff&size=150&rounded=true`;
}

/** Formats markets array for display with emoji */
function formatMarket(markets: string[] | undefined): string {
  if (!markets || markets.length === 0) return "";
  return `📌 ${markets.join(", ")}`;
}

/** Formats brands array for display */
function formatBrand(brands: string[] | undefined): string {
  if (!brands || brands.length === 0) return "";
  return brands.join(", ");
}

// ============================================================================
// MAIN COMMAND COMPONENT
// ============================================================================

export default function Command() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const stored = await LocalStorage.getItem<string>("clients");
      if (stored) {
        let parsedClients: Client[] = JSON.parse(stored);
        // Migrate old clients without markets/brands
        parsedClients = parsedClients.map((client) => ({
          ...client,
          markets: client.markets || [],
          brands: client.brands || [],
        }));
        setClients(parsedClients);
      } else {
        await LocalStorage.setItem("clients", JSON.stringify(DEFAULT_CLIENTS));
        setClients(DEFAULT_CLIENTS);
      }
    } catch (error) {
      console.error("Error loading clients:", error);
      setClients(DEFAULT_CLIENTS);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.copy(text);
    showToast({
      style: Toast.Style.Success,
      title: `Copied ${label}`,
      message: text,
    });
  };

  const deleteClient = async (id: string) => {
    const updated = clients.filter((c) => c.id !== id);
    await LocalStorage.setItem("clients", JSON.stringify(updated));
    setClients(updated);
    showToast({
      style: Toast.Style.Success,
      title: "Client deleted",
    });
  };

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search clients by name or email...">
      {clients.map((client) => (
        <List.Item
          key={client.id}
          icon={Icon.Person}
          title={client.name}
          subtitle={client.email}
          accessories={[{ text: formatMarket(client.markets) }, { text: formatBrand(client.brands) }]}
          actions={
            <ActionPanel>
              <Action.Push
                title="View"
                target={
                  <ClientDetail
                    client={client}
                    onCopy={copyToClipboard}
                    onRefresh={loadClients}
                    onDelete={deleteClient}
                  />
                }
              />
              <Action
                title="Copy Email"
                onAction={() => copyToClipboard(client.email, "email")}
                shortcut={{
                  macOS: { modifiers: ["cmd"], key: "c" },
                  windows: { modifiers: ["ctrl"], key: "c" },
                }}
              />
              <Action
                title="Copy Name"
                onAction={() => copyToClipboard(client.name, "name")}
                shortcut={Keyboard.Shortcut.Common.Copy}
              />
              <Action.Push title="Edit Client" target={<EditClientForm client={client} onSave={loadClients} />} />
              <Action
                title="Delete Client"
                style={Action.Style.Destructive}
                onAction={() => deleteClient(client.id)}
                shortcut={Keyboard.Shortcut.Common.Remove}
              />
            </ActionPanel>
          }
        />
      ))}

      <List.Item
        icon={Icon.Plus}
        title="Add New Client"
        actions={
          <ActionPanel>
            <Action.Push title="Add Client" target={<EditClientForm client={null} onSave={loadClients} />} />
          </ActionPanel>
        }
      />
    </List>
  );
}

// ============================================================================
// CLIENT DETAIL VIEW
// ============================================================================

interface ClientDetailProps {
  client: Client;
  onCopy: (text: string, label: string) => Promise<void>;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<void>;
}

function ClientDetail({ client, onCopy, onRefresh, onDelete }: ClientDetailProps) {
  const avatarUrl = generateAvatarUrl(client.name);

  let markdown = `
![${client.name}](${avatarUrl})

# ${client.name}

**Email:** ${client.email}  
**Department:** ${client.department}  
**Account:** ${client.account}  `;

  if (client.markets && client.markets.length > 0) {
    markdown += `\n**Markets:** ${formatMarket(client.markets)}  `;
  }

  if (client.brands && client.brands.length > 0) {
    markdown += `\n**Brands:** ${formatBrand(client.brands)}`;
  }

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action title="Copy Email" onAction={() => onCopy(client.email, "email")} />
          <Action title="Copy Name" onAction={() => onCopy(client.name, "name")} />
          <Action.Push title="Edit Client" target={<EditClientForm client={client} onSave={onRefresh} />} />
          <Action
            title="Delete Client"
            style={Action.Style.Destructive}
            onAction={() => onDelete(client.id)}
            shortcut={Keyboard.Shortcut.Common.Remove}
          />
        </ActionPanel>
      }
    />
  );
}

// ============================================================================
// CLIENT FORM (Add/Edit)
// ============================================================================

interface EditClientFormProps {
  client: Client | null;
  onSave: () => void;
}

interface FormValues {
  name: string;
  email: string;
  department: string;
  account: string;
  brands: string[];
  markets: string[];
}

function EditClientForm({ client, onSave }: EditClientFormProps) {
  const isEditing = !!client;

  const handleSubmit = async (values: FormValues) => {
    try {
      const stored = await LocalStorage.getItem<string>("clients");
      const clients: Client[] = stored ? JSON.parse(stored) : [];

      const clientData: Omit<Client, "id"> = {
        name: values.name,
        email: values.email,
        department: values.department,
        account: values.account,
        brands: values.brands,
        markets: values.markets,
      };

      if (isEditing && client) {
        const index = clients.findIndex((c) => c.id === client.id);
        if (index !== -1) {
          clients[index] = { id: client.id, ...clientData };
        }
      } else {
        clients.push({
          id: Date.now().toString(),
          ...clientData,
        });
      }

      await LocalStorage.setItem("clients", JSON.stringify(clients));
      showToast({
        style: Toast.Style.Success,
        title: isEditing ? "Client updated" : "Client added",
      });
      onSave();
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Error saving client",
        message: String(error),
      });
    }
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title={isEditing ? "Update Client" : "Add Client"} onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="name" title="Name" placeholder="John Doe" defaultValue={client?.name || ""} />
      <Form.TextField id="email" title="Email" placeholder="john@example.com" defaultValue={client?.email || ""} />
      <Form.Dropdown id="department" title="Department" defaultValue={client?.department || ""}>
        {DEPARTMENTS.map((dept) => (
          <Form.Dropdown.Item key={dept.value} value={dept.value} title={dept.label} />
        ))}
      </Form.Dropdown>
      <Form.Dropdown id="account" title="Account" defaultValue={client?.account || ""}>
        {ACCOUNTS.map((acc) => (
          <Form.Dropdown.Item key={acc.value} value={acc.value} title={acc.label} />
        ))}
      </Form.Dropdown>
      <Form.TagPicker id="brands" title="Brands" defaultValue={client?.brands || []}>
        {BRANDS.map((brand) => (
          <Form.TagPicker.Item key={brand.value} value={brand.value} title={brand.label} />
        ))}
      </Form.TagPicker>
      <Form.TagPicker id="markets" title="Markets" defaultValue={client?.markets || []}>
        {MARKETS.map((market) => (
          <Form.TagPicker.Item key={market.value} value={market.value} title={market.label} />
        ))}
      </Form.TagPicker>
    </Form>
  );
}

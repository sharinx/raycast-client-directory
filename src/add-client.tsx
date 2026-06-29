import { ActionPanel, Form, Action, showToast, Toast } from "@raycast/api";
import { LocalStorage } from "@raycast/api";
import { preferences, parsePreference } from "./preferences";

interface Client {
  id: string;
  name: string;
  email: string;
  department: string;
  account: string;
  markets?: string[];
  brands?: string[];
}

// Parse preferences into dropdown options
const ACCOUNTS = parsePreference(preferences.accounts);
const DEPARTMENTS = parsePreference(preferences.departments);
const BRANDS = parsePreference(preferences.brands);
const MARKETS = parsePreference(preferences.markets).map((item) => ({
  value: item.value,
  label: `${item.label} (${item.value})`,
}));

export default function AddClient() {
  const handleSubmit = async (values: {
    name: string;
    email: string;
    department: string;
    account: string;
    brands: string[];
    markets: string[];
  }) => {
    try {
      const stored = await LocalStorage.getItem<string>("clients");
      const clients: Client[] = stored ? JSON.parse(stored) : [];

      const newClient: Client = {
        id: Date.now().toString(),
        name: values.name,
        email: values.email,
        department: values.department,
        account: values.account,
        brands: values.brands,
        markets: values.markets,
      };

      clients.push(newClient);
      await LocalStorage.setItem("clients", JSON.stringify(clients));

      showToast({
        style: Toast.Style.Success,
        title: "Client added",
        message: `${values.name} has been added to the directory`,
      });
    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Error adding client",
        message: String(error),
      });
    }
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Add Client" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="name" title="Name" placeholder="John Doe" />
      <Form.TextField id="email" title="Email" placeholder="john@example.com" />
      <Form.Dropdown id="department" title="Department" defaultValue="">
        {DEPARTMENTS.map((dept) => (
          <Form.Dropdown.Item key={dept.value} value={dept.value} title={dept.label} />
        ))}
      </Form.Dropdown>
      <Form.Dropdown id="account" title="Account" defaultValue="">
        {ACCOUNTS.map((acc) => (
          <Form.Dropdown.Item key={acc.value} value={acc.value} title={acc.label} />
        ))}
      </Form.Dropdown>
      <Form.TagPicker id="brands" title="Brands" defaultValue={[]}>
        {BRANDS.map((brand) => (
          <Form.TagPicker.Item key={brand.value} value={brand.value} title={brand.label} />
        ))}
      </Form.TagPicker>
      <Form.TagPicker id="markets" title="Markets" defaultValue={[]}>
        {MARKETS.map((market) => (
          <Form.TagPicker.Item key={market.value} value={market.value} title={market.label} />
        ))}
      </Form.TagPicker>
    </Form>
  );
}

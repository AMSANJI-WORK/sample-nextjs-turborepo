import { useState } from "react";
import { Button, Field, Dialog, Select, Table, Price } from "./elements";
const meta = { title: "Studio/Controls" };
export default meta;
export const Action = () => (
  <div className="inline">
    <Button>Save changes</Button>
    <Button disabled>Saving…</Button>
  </div>
);
export const Quantity = () => <Field label="Quantity" defaultValue="12" />;
export const Currency = () => <Price amount={8400} lang="en" />;
export const Inventory = () => (
  <Table headers={["Piece", "Quantity"]}>
    <tr>
      <td>Arc vessel</td>
      <td>12</td>
    </tr>
  </Table>
);
export function Studio() {
  const [value, setValue] = useState("ember");
  return (
    <Select
      value={value}
      onChange={setValue}
      options={{ ember: "Ember", juniper: "Juniper" }}
      label="Studio"
      lang="en"
    />
  );
}
export function Sheet() {
  const [open, setOpen] = useState(false);
  return (
    <div dir="rtl" lang="fa">
      <Button onClick={() => setOpen(true)}>جزئیات</Button>
      {open && (
        <Dialog lang="fa" title="موجودی" onClose={() => setOpen(false)}>
          <Price amount={8400} lang="fa" />
        </Dialog>
      )}
    </div>
  );
}

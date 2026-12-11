import { ActionForm, AField } from "@/components/admin/action-form";
import { NativeSelect } from "@/components/admin/native-select";
import { saveGeneralSettings } from "@/lib/admin/settings-actions";
import { db } from "@/db"; void db;
export default async function P() {
  return (
    <ActionForm action={saveGeneralSettings}>
      <AField name="defaultPreset" label="B" hint="x"><NativeSelect defaultValue="atelier" options={[{value:"a",label:"b"}]} /></AField>
    </ActionForm>
  );
}

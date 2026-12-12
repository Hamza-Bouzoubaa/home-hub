import { PageHeader } from "../../components/page-header";
import { Skeleton } from "../../components/skeleton";
import { useHousehold } from "../household/use-household";
import { HomeSettings } from "./home-settings";
import { PeopleSettings } from "./people-settings";
import { ThisDeviceSettings } from "./this-device-settings";

export function SettingsPage() {
  const { data: household } = useHousehold();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Settings"
        description="Make Home Hub feel like yours. Changes save as you go."
      />
      <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-start">
        {household ? <HomeSettings household={household} /> : <Skeleton className="h-96" />}
        <div className="grid gap-4">
          <PeopleSettings />
          <ThisDeviceSettings />
        </div>
      </div>
    </div>
  );
}

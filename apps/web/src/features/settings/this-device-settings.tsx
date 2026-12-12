import { useState } from "react";
import { Avatar } from "../../components/avatar";
import { Button } from "../../components/button";
import { useMe } from "../household/use-me";
import { WhoAmISheet } from "../household/who-am-i-sheet";
import { SettingsField } from "./settings-field";
import { SettingsSection } from "./settings-section";

/** Who is holding this device: greeted on Home and signing notes. */
export function ThisDeviceSettings() {
  const { me } = useMe();
  const [choosing, setChoosing] = useState(false);

  return (
    <SettingsSection title="📱 This device" scope="This device">
      <SettingsField label="This device is">
        <div className="flex items-center gap-2 text-sm">
          {me ? (
            <>
              <Avatar name={me.name} color={me.color} size="sm" />
              {me.name}
            </>
          ) : (
            <span className="text-stone-500">Nobody chosen</span>
          )}
          <span className="text-stone-300 dark:text-stone-600">·</span>
          <Button variant="ghost" onClick={() => setChoosing(true)} className="-ml-2">
            Change
          </Button>
          <WhoAmISheet open={choosing} onClose={() => setChoosing(false)} />
        </div>
      </SettingsField>
    </SettingsSection>
  );
}

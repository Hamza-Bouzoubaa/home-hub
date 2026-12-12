import { SwatchPicker } from "../../components/swatch-picker";
import { colors } from "../../lib/accent";
import { errorMessage } from "../../lib/error-message";
import { type Household, useUpdateHousehold } from "../household/use-household";
import { CoverPhotoField } from "./cover-photo-field";
import { NameInput } from "./name-input";
import { SettingsField } from "./settings-field";
import { SettingsSection } from "./settings-section";

/** Cover, name and accent: what both of you see on Home. */
export function HomeSettings({ household }: { household: Household }) {
  const update = useUpdateHousehold();

  return (
    <SettingsSection title="🏡 Home" scope="Everyone" description="What you both see on Home.">
      <CoverPhotoField coverImage={household.coverImage} />
      <SettingsField label="Household name">
        <NameInput
          value={household.name ?? ""}
          onSave={(name) => update.mutate({ name })}
          label="Household name"
          placeholder="Our home"
          className="sm:w-60"
        />
      </SettingsField>
      <SettingsField label="Accent colour">
        <SwatchPicker
          colors={colors}
          value={household.accent}
          onChange={(accent) => update.mutate({ accent })}
          label="Accent colour"
          size="sm"
        />
      </SettingsField>
      {update.isError && (
        <p className="py-2 text-sm text-rose-600 dark:text-rose-400">
          {errorMessage(update.error)}
        </p>
      )}
    </SettingsSection>
  );
}

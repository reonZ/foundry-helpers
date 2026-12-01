import { ConsumableSource, ItemPF2e, OneToTen, SpellConsumableItemType, SpellPF2e } from "@7h3laughingman/pf2e-types";
import { ErrorPF2e, MAGIC_TRADITIONS, objectHasKey, setHasElement } from ".";
import { ImageFilePath, R } from "..";

/**
 * slightly modified version of
 * https://github.com/foundryvtt/pf2e/blob/42040d8b7850e7a99389887e2e0d8ae166b08815/src/module/item/consumable/spell-consumables.ts#L22
 */
async function createConsumableFromSpell(
    spell: SpellPF2e,
    {
        type,
        heightenedLevel: rank = spell.baseRank,
        mystified = false,
        itemImg,
        itemName,
        temp,
    }: {
        type: SpellConsumableItemType;
        heightenedLevel?: OneToTen;
        mystified?: boolean;
        // added stuff
        temp?: boolean;
        itemName?: string;
        itemImg?: ImageFilePath;
    },
): Promise<ConsumableSource> {
    const data = objectHasKey(CONFIG.PF2E.spellcastingItems, type) ? CONFIG.PF2E.spellcastingItems[type] : null;
    const uuid = data?.compendiumUuids[rank] ?? null;
    const consumable = uuid ? await fromUuid<ItemPF2e>(uuid) : null;
    if (!consumable?.isOfType("consumable")) {
        throw ErrorPF2e("Failed to retrieve consumable item");
    }

    const consumableSource = { ...consumable.toObject(), _id: null }; // Clear _id

    const traits = consumableSource.system.traits;
    traits.value = R.unique([...traits.value, ...spell.system.traits.value]);
    traits.rarity = spell.rarity;
    if (traits.value.includes("magical") && traits.value.some((t) => setHasElement(MAGIC_TRADITIONS, t))) {
        traits.value.splice(traits.value.indexOf("magical"), 1);
    }
    traits.value.sort();

    consumableSource.name =
        data?.nameTemplate && !itemName
            ? game.i18n.format(data.nameTemplate, { name: spell.name, level: rank })
            : `${itemName ?? type} of ${spell.name} (Rank ${rank})`;
    const description = consumableSource.system.description.value;

    consumableSource.system.description.value = (() => {
        const paragraphElement = document.createElement("p");
        const linkUuid = spell.parent ? spell.sourceId : spell.uuid;
        paragraphElement.append(linkUuid ? `@UUID[${linkUuid}]{${spell.name}}` : spell.description);

        const containerElement = document.createElement("div");
        const hrElement = document.createElement("hr");
        containerElement.append(paragraphElement, hrElement);
        hrElement.insertAdjacentHTML("afterend", description);

        return containerElement.innerHTML;
    })();

    // Cantrip-only categories (e.g. cantrip deck) aren't single-spell consumables — skip embedding.
    if (!data?.cantripsOnly) {
        consumableSource.system.spell = foundry.utils.mergeObject(
            spell._source,
            { _id: foundry.utils.randomID(), system: { location: { value: null, heightenedLevel: rank } } },
            { inplace: false },
        );
    }

    if (mystified) {
        consumableSource.system.identification.status = "unidentified";
    }

    if (typeof itemImg === "string") {
        consumableSource.img = itemImg;
    }

    if (temp) {
        consumableSource.system.temporary = true;
    }

    return consumableSource;
}

export { createConsumableFromSpell };

import { ConsumableSource, OneToTen, SpellConsumableItemType, SpellPF2e } from "@7h3laughingman/pf2e-types";
import { ImageFilePath } from "..";
/**
 * slightly modified version of
 * https://github.com/foundryvtt/pf2e/blob/42040d8b7850e7a99389887e2e0d8ae166b08815/src/module/item/consumable/spell-consumables.ts#L22
 */
declare function createConsumableFromSpell(spell: SpellPF2e, { type, heightenedLevel: rank, mystified, itemImg, itemName, temp, }: {
    type: SpellConsumableItemType;
    heightenedLevel?: OneToTen;
    mystified?: boolean;
    temp?: boolean;
    itemName?: string;
    itemImg?: ImageFilePath;
}): Promise<ConsumableSource>;
export { createConsumableFromSpell };

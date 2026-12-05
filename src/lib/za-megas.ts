import type { SpeciesSummary } from "@/types/pokemon";

export interface ZaMegaEntry extends SpeciesSummary {
  baseSpecies: string;
  megaStone: string;
}

function makeZaMega(
  name: string,
  baseSpecies: string,
  num: number,
  types: string[],
  stats: [number, number, number, number, number, number],
  abilities: string[],
  megaStone: string
): ZaMegaEntry {
  const [hp, atk, def, spa, spd, spe] = stats;
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]/g, ""),
    name,
    baseSpecies,
    num,
    types,
    baseStats: { hp, atk, def, spa, spd, spe },
    bst: hp + atk + def + spa + spd + spe,
    abilities,
    megaStone,
    tier: "Reg M-D",
  };
}

export const ZA_MEGAS: ZaMegaEntry[] = [
  makeZaMega("Raichu-Mega-X", "Raichu", 26, ["Electric"], [60, 135, 95, 90, 95, 110], ["Electric Surge"], "Raichunite X"),
  makeZaMega("Raichu-Mega-Y", "Raichu", 26, ["Electric"], [60, 100, 55, 160, 80, 130], ["No Guard"], "Raichunite Y"),
  makeZaMega("Clefable-Mega", "Clefable", 36, ["Fairy", "Flying"], [95, 80, 93, 135, 110, 70], ["Magic Bounce"], "Clefablite"),
  makeZaMega("Victreebel-Mega", "Victreebel", 71, ["Grass", "Poison"], [80, 125, 85, 135, 95, 70], ["Innards Out"], "Victreebelite"),
  makeZaMega("Starmie-Mega", "Starmie", 121, ["Water", "Psychic"], [60, 95, 105, 130, 105, 120], ["Huge Power"], "Starminite"),
  makeZaMega("Dragonite-Mega", "Dragonite", 149, ["Dragon", "Flying"], [91, 124, 115, 145, 125, 100], ["Multiscale"], "Dragonitite"),
  makeZaMega("Meganium-Mega", "Meganium", 154, ["Grass", "Fairy"], [80, 92, 115, 143, 115, 80], ["Mega Sol"], "Meganiumite"),
  makeZaMega("Feraligatr-Mega", "Feraligatr", 160, ["Water", "Dragon"], [85, 160, 125, 89, 93, 78], ["Dragonize"], "Feraligatrite"),
  makeZaMega("Skarmory-Mega", "Skarmory", 227, ["Steel", "Flying"], [65, 140, 110, 40, 100, 110], ["Stalwart"], "Skarmorite"),
  makeZaMega("Chimecho-Mega", "Chimecho", 358, ["Psychic", "Steel"], [75, 50, 110, 135, 120, 65], ["Levitate"], "Chimechonite"),
  makeZaMega("Absol-Mega-Z", "Absol", 359, ["Dark", "Ghost"], [65, 154, 60, 75, 60, 151], ["Magic Bounce"], "Absolite Z"),
  makeZaMega("Staraptor-Mega", "Staraptor", 398, ["Normal", "Flying"], [85, 140, 100, 60, 90, 110], ["Contrary"], "Staraptite"),
  makeZaMega("Garchomp-Mega-Z", "Garchomp", 445, ["Dragon", "Ground"], [108, 130, 85, 141, 85, 151], ["Tough Claws"], "Garchompite Z"),
  makeZaMega("Lucario-Mega-Z", "Lucario", 448, ["Fighting", "Steel"], [70, 100, 70, 164, 70, 151], ["Prankster"], "Lucarionite Z"),
  makeZaMega("Froslass-Mega", "Froslass", 478, ["Ice", "Ghost"], [70, 80, 70, 140, 100, 120], ["Snow Warning"], "Froslassite"),
  makeZaMega("Heatran-Mega", "Heatran", 485, ["Fire", "Steel"], [91, 120, 106, 175, 141, 67], ["Water Compaction", "Flash Fire"], "Heatranite"),
  makeZaMega("Darkrai-Mega", "Darkrai", 491, ["Dark"], [70, 120, 130, 165, 130, 85], ["Bad Dreams"], "Darkrainite"),
  makeZaMega("Emboar-Mega", "Emboar", 500, ["Fire", "Fighting"], [110, 148, 75, 110, 110, 75], ["Mold Breaker"], "Emboarite"),
  makeZaMega("Excadrill-Mega", "Excadrill", 530, ["Ground", "Steel"], [110, 165, 100, 65, 65, 103], ["Piercing Drill", "Mold Breaker"], "Excadrillite"),
  makeZaMega("Scolipede-Mega", "Scolipede", 545, ["Bug", "Poison"], [60, 140, 149, 75, 99, 62], ["Speed Boost"], "Scolipedite"),
  makeZaMega("Scrafty-Mega", "Scrafty", 560, ["Dark", "Fighting"], [65, 130, 135, 55, 135, 68], ["Intimidate"], "Scraftinite"),
  makeZaMega("Eelektross-Mega", "Eelektross", 604, ["Electric"], [85, 145, 80, 135, 90, 80], ["Levitate"], "Eelektrossite"),
  makeZaMega("Chandelure-Mega", "Chandelure", 609, ["Ghost", "Fire"], [60, 75, 110, 175, 110, 90], ["Infiltrator"], "Chandelurite"),
  makeZaMega("Golurk-Mega", "Golurk", 623, ["Ground", "Ghost"], [89, 159, 105, 70, 105, 55], ["Unseen Fist"], "Golurkite"),
  makeZaMega("Chesnaught-Mega", "Chesnaught", 652, ["Grass", "Fighting"], [88, 137, 172, 74, 115, 44], ["Bulletproof"], "Chesnaughtite"),
  makeZaMega("Delphox-Mega", "Delphox", 655, ["Fire", "Psychic"], [75, 69, 72, 159, 125, 134], ["Levitate"], "Delphoxite"),
  makeZaMega("Greninja-Mega", "Greninja", 658, ["Water", "Dark"], [72, 125, 77, 133, 81, 142], ["Protean"], "Greninjite"),
  makeZaMega("Pyroar-Mega", "Pyroar", 668, ["Fire", "Normal"], [86, 88, 92, 129, 86, 126], ["Thermal Boost"], "Pyroarite"),
  makeZaMega("Floette-Mega", "Floette", 670, ["Fairy"], [74, 85, 87, 155, 148, 102], ["Fairy Aura"], "Floettite"),
  makeZaMega("Meowstic-Mega", "Meowstic", 678, ["Psychic"], [74, 48, 76, 143, 101, 124], ["Trace"], "Meowsticite"),
  makeZaMega("Malamar-Mega", "Malamar", 687, ["Dark", "Psychic"], [86, 102, 88, 98, 120, 88], ["Contrary"], "Malamarite"),
  makeZaMega("Barbaracle-Mega", "Barbaracle", 689, ["Rock", "Fighting"], [72, 140, 130, 64, 106, 88], ["Tough Claws"], "Barbaraclite"),
  makeZaMega("Dragalge-Mega", "Dragalge", 691, ["Poison", "Dragon"], [65, 85, 105, 132, 163, 44], ["Adaptability"], "Dragalgite"),
  makeZaMega("Hawlucha-Mega", "Hawlucha", 701, ["Fighting", "Flying"], [78, 137, 100, 74, 93, 118], ["No Guard"], "Hawluchanite"),
  makeZaMega("Zygarde-Mega", "Zygarde", 718, ["Dragon", "Ground"], [216, 70, 91, 216, 85, 100], ["Power Construct"], "Zygardite"),
  makeZaMega("Crabominable-Mega", "Crabominable", 740, ["Fighting", "Ice"], [97, 157, 122, 62, 107, 33], ["Iron Fist"], "Crabominite"),
  makeZaMega("Golisopod-Mega", "Golisopod", 768, ["Bug", "Water"], [75, 150, 175, 70, 120, 40], ["Tough Claws"], "Golisopite"),
  makeZaMega("Drampa-Mega", "Drampa", 780, ["Normal", "Dragon"], [78, 85, 110, 160, 116, 36], ["Berserk"], "Drampanite"),
  makeZaMega("Magearna-Mega", "Magearna", 801, ["Steel", "Fairy"], [80, 125, 115, 170, 115, 95], ["Soul-Heart"], "Magearnite"),
  makeZaMega("Zeraora-Mega", "Zeraora", 807, ["Electric"], [88, 157, 75, 147, 80, 153], ["Speed Boost"], "Zeraorite"),
  makeZaMega("Falinks-Mega", "Falinks", 870, ["Fighting"], [65, 135, 135, 70, 65, 100], ["Defiant", "Battle Armor"], "Falinksite"),
  makeZaMega("Scovillain-Mega", "Scovillain", 952, ["Grass", "Fire"], [65, 138, 85, 138, 85, 75], ["Spicy Spray"], "Scovillainite"),
  makeZaMega("Glimmora-Mega", "Glimmora", 970, ["Rock", "Poison"], [83, 90, 105, 150, 96, 101], ["Adaptability"], "Glimmorite"),
  makeZaMega("Tatsugiri-Mega", "Tatsugiri", 978, ["Dragon", "Water"], [68, 65, 80, 155, 115, 112], ["Special Order"], "Tatsugirite"),
  makeZaMega("Baxcalibur-Mega", "Baxcalibur", 998, ["Dragon", "Ice"], [115, 175, 112, 85, 106, 107], ["Thermal Exchange"], "Baxcalibrite"),
];

export const ZA_MEGA_BY_NAME = new Map<string, ZaMegaEntry>(
  ZA_MEGAS.map((m) => [m.name.toLowerCase(), m])
);

export const ZA_MEGA_STONES: string[] = ZA_MEGAS.map((m) => m.megaStone);

import * as readline from "readline";

export const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

export const url = "https://www.dnd5eapi.co/api/2014/monsters";
export const baseApi = "https://www.dnd5eapi.co"

export interface Root {
    count: number
    results: Result[]
}

export interface Result {
    index: string
    name: string
    url: string
}

export interface Monster {
    index: string
    name: string
    size: string
    type: string
    alignment: string
    armor_class: ArmorClass[]
    hit_points: number
    hit_dice: string
    hit_points_roll: string
    speed: Speed
    strength: number
    dexterity: number
    constitution: number
    intelligence: number
    wisdom: number
    charisma: number
    proficiencies: Proficiency[]
    damage_vulnerabilities: any[]
    damage_resistances: any[]
    damage_immunities: any[]
    condition_immunities: any[]
    senses: Senses
    languages: string
    challenge_rating: number
    proficiency_bonus: number
    xp: number
    special_abilities: SpecialAbility[]
    actions: Action[]
    legendary_actions: LegendaryAction[]
    image: string
    url: string
    updated_at: string
    forms: any[]
    reactions: any[]
}

export interface ArmorClass {
    type: string
    value: number
}

export interface Speed {
    walk: string
    swim: string
}

export interface Proficiency {
    value: number
    proficiency: Proficiency2
}

export interface Proficiency2 {
    index: string
    name: string
    url: string
}

export interface Senses {
    darkvision: string
    passive_perception: number
}

export interface SpecialAbility {
    name: string
    desc: string
    damage: any[]
    dc?: Dc
}

export interface Dc {
    dc_type: DcType
    dc_value: number
    success_type: string
}

export interface DcType {
    index: string
    name: string
    url: string
}

export interface Action {
    damage: Damage[]
    name: string
    multiattack_type?: string
    desc: string
    actions: Action2[]
    attack_bonus?: number
    dc?: Dc2
    usage?: Usage
}

export interface Damage {
    damage_type: DamageType
    damage_dice: string
}

export interface DamageType {
    index: string
    name: string
    url: string
}

export interface Action2 {
    action_name: string
    count: string
    type: string
}

export interface Dc2 {
    dc_type: DcType2
    dc_value: number
    success_type: string
}

export interface DcType2 {
    index: string
    name: string
    url: string
}

export interface Usage {
    type: string
    times: number
}

export interface LegendaryAction {
    name: string
    desc: string
    damage: Damage2[]
}

export interface Damage2 {
    damage_type: DamageType2
    damage_dice: string
}

export interface DamageType2 {
    index: string
    name: string
    url: string
}

export interface NormalizedMonster {
    index: string;
    name: string;
    size: string;
    type: string;
    alignment: string;
    cr: number;
    ac: number;
    hp: number;
    speed: number;
    stats: {
        str: number;
        dex: number;
        con: number;
        int: number;
        wis: number;
        cha: number;
    };
    immuneCount: number;
    resistCount: number;
    vulnCount: number;
    hasLegendary: boolean;
}

export interface TypeStats {
    count: number;
    avgCR: number;
    maxHP: number;
}

export type CRBucket = "0-1" | "2-4" | "5-9" | "10+";


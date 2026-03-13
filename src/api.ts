import { url, baseApi, rl, type Root, type Result, type Monster, type NormalizedMonster, type TypeStats, type CRBucket } from "./types";

// ─────────────────────────────────────────────
// FETCH
// ─────────────────────────────────────────────

export async function getData(): Promise<Result[]> {
    try {
        const response = await fetch(url);
        const datos: Root = await response.json();
        return datos.results.slice(0, 40);
    } catch (error) {
        console.error("Error al obtener datos:", error);
        return [];
    }
}

export async function extraerDatosMonstruos(monstruos: Result[]): Promise<Monster[]> {
    try {
        const promesas = monstruos.map(monstruo => fetch(`${baseApi}${monstruo.url}`));
        const respuestas = await Promise.all(promesas);
        const datos: Monster[] = await Promise.all(respuestas.map(r => r.json() as Promise<Monster>));
        return datos;
    } catch (error) {
        console.error("Error al extraer datos de monstruos:", error);
        return [];
    }
}

// ─────────────────────────────────────────────
// INPUT
// ─────────────────────────────────────────────

export function pregunta(texto: string): Promise<string> {
    return new Promise(resolve => {
        rl.question(texto, respuesta => {
            resolve(respuesta.trim());
        });
    });
}

export async function pedirFiltros(): Promise<{ cr: number; hp: number; tipo: string }> {
    const crInput = await pregunta("Ingresa el CR mínimo: ");
    const hpInput = await pregunta("Ingresa el HP mínimo: ");
    const tipo = await pregunta("Ingresa el tipo de monstruo (ej: dragon, undead): ");

    return {
        cr: parseFloat(crInput) || 0,
        hp: parseInt(hpInput) || 0,
        tipo: tipo.toLowerCase(),
    };
}

// ─────────────────────────────────────────────
// PARTE A — NORMALIZACIÓN (map)
// ─────────────────────────────────────────────

function normalizarAC(monster: Monster): number {
    if (!monster.armor_class || monster.armor_class.length === 0) return 0;
    return Math.max(...monster.armor_class.map(a => a.value));
}

function normalizarSpeed(monster: Monster): number {
    const speed = monster.speed as any;
    if (!speed) return 0;

    const parsear = (val: string | undefined): number => {
        if (!val) return 0;
        const num = parseInt(val.replace(/[^0-9]/g, ""), 10);
        return isNaN(num) ? 0 : num;
    };

    return Math.max(
        parsear(speed.walk),
        parsear(speed.fly),
        parsear(speed.swim),
        parsear(speed.burrow),
        parsear(speed.climb),
    );
}

export function normalizarMonstruo(m: Monster): NormalizedMonster {
    return {
        index: m.index,
        name: m.name,
        size: m.size,
        type: m.type,
        alignment: m.alignment,
        cr: m.challenge_rating,
        ac: normalizarAC(m),
        hp: m.hit_points,
        speed: normalizarSpeed(m),
        stats: {
            str: m.strength,
            dex: m.dexterity,
            con: m.constitution,
            int: m.intelligence,
            wis: m.wisdom,
            cha: m.charisma,
        },
        immuneCount: m.damage_immunities?.length ?? 0,
        resistCount: m.damage_resistances?.length ?? 0,
        vulnCount: m.damage_vulnerabilities?.length ?? 0,
        hasLegendary: (m.legendary_actions?.length ?? 0) > 0,
    };
}

export function normalizarTodos(monstruos: Monster[]): NormalizedMonster[] {
    return monstruos.map(normalizarMonstruo);
}

// ─────────────────────────────────────────────
// PARTE B — CONSULTAS
// ─────────────────────────────────────────────

/** 1. filter — CR >= 5 y HP >= 80 (usa valores pedidos por consola) */
export function filtrarFuertes(monstruos: NormalizedMonster[], cr: number, hp: number): NormalizedMonster[] {
    return monstruos.filter(m => m.cr >= cr && m.hp >= hp);
}

/** 2. find — primer monstruo del tipo ingresado con CR >= cr */
export function primerDeTipo(monstruos: NormalizedMonster[], tipo: string, cr: number): NormalizedMonster | undefined {
    return monstruos.find(m => m.type === tipo && m.cr >= cr);
}

/** 3. some — ¿existe algún monstruo legendario? */
export function hayLegendarios(monstruos: NormalizedMonster[]): boolean {
    return monstruos.some(m => m.hasLegendary === true);
}

/** 4. every — ¿todos tienen los 6 stats y hp > 0? */
export function todosCompletos(monstruos: NormalizedMonster[]): boolean {
    return monstruos.every(m => {
        const { str, dex, con, int, wis, cha } = m.stats;
        return m.hp > 0 && [str, dex, con, int, wis, cha].every(v => typeof v === "number" && !isNaN(v));
    });
}

/** 5. reduce — agrupar por type: { count, avgCR, maxHP } */
export function agruparPorTipo(monstruos: NormalizedMonster[]): Record<string, TypeStats> {
    const acc = monstruos.reduce<Record<string, { count: number; totalCR: number; maxHP: number }>>(
        (acc, m) => {
            if (!acc[m.type]) acc[m.type] = { count: 0, totalCR: 0, maxHP: 0 };

            const entrada = acc[m.type]!; // non-null assertion
            entrada.count++;
            entrada.totalCR += m.cr;
            entrada.maxHP = Math.max(entrada.maxHP, m.hp);

            return acc;
        }, {}
    );

    return Object.fromEntries(
        Object.entries(acc).map(([tipo, datos]) => [
            tipo,
            {
                count: datos.count,
                avgCR: Math.round((datos.totalCR / datos.count) * 10) / 10,
                maxHP: datos.maxHP,
            }
        ])
    );
}

/** 6. reduce — clasificar en buckets por CR */
export function clasificarPorCR(monstruos: NormalizedMonster[]): Record<CRBucket, number> {
    return monstruos.reduce(
        (acc, m) => {
            let bucket: CRBucket;
            if (m.cr <= 1) bucket = "0-1";
            else if (m.cr <= 4) bucket = "2-4";
            else if (m.cr <= 9) bucket = "5-9";
            else bucket = "10+";

            acc[bucket]++;
            return acc;
        },
        { "0-1": 0, "2-4": 0, "5-9": 0, "10+": 0 } as Record<CRBucket, number>
    );
}
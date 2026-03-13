import {
    getData,
    extraerDatosMonstruos,
    normalizarTodos,
    pedirFiltros,
    filtrarFuertes,
    primerDeTipo,
    hayLegendarios,
    todosCompletos,
    agruparPorTipo,
    clasificarPorCR
} from "./api";
import { rl } from "./types";

async function main() {
    console.log("⏳ Obteniendo lista de monstruos...");
    const resultados = await getData();

    console.log("⏳ Descargando datos completos...");
    const crudos = await extraerDatosMonstruos(resultados);

    console.log("⏳ Normalizando...\n");
    const monstruos = normalizarTodos(crudos);

    // ── Pedir filtros por consola ──────────────────────
    const { cr, hp, tipo } = await pedirFiltros();

    // ── 1. filter ──────────────────────────────────────
    console.log(`\n--- 1. filter: CR >= ${cr} y HP >= ${hp} ---`);
    const fuertes = filtrarFuertes(monstruos, cr, hp);
    console.log(`Encontrados: ${fuertes.length}`);
    fuertes.forEach(m => console.log(`  ${m.name} | CR: ${m.cr} | HP: ${m.hp}`));

    // ── 2. find ────────────────────────────────────────
    console.log(`\n--- 2. find: primer "${tipo}" con CR >= ${cr} ---`);
    const primero = primerDeTipo(monstruos, tipo, cr);
    console.log(primero
        ? `  ${primero.name} | CR: ${primero.cr} | HP: ${primero.hp}`
        : `  No se encontró ningún "${tipo}" con CR >= ${cr}`
    );

    // ── 3. some ────────────────────────────────────────
    console.log("\n--- 3. some: ¿existe algún monstruo legendario? ---");
    console.log(" ", hayLegendarios(monstruos));

    // ── 4. every ───────────────────────────────────────
    console.log("\n--- 4. every: ¿todos tienen 6 stats y hp > 0? ---");
    console.log(" ", todosCompletos(monstruos));

    // ── 5. reduce: agrupar por tipo ────────────────────
    console.log("\n--- 5. reduce: agrupar por tipo ---");
    const porTipo = agruparPorTipo(monstruos);
    console.log(JSON.stringify(porTipo, null, 2));

    // ── 6. reduce: buckets por CR ──────────────────────
    console.log("\n--- 6. reduce: clasificar por CR ---");
    const buckets = clasificarPorCR(monstruos);
    console.log(JSON.stringify(buckets, null, 2));

    rl.close();
}

main();
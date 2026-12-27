// Testes da Fase 0 (itens 1 a 5) — rodar: node tests/fase0.mjs
import assert from "node:assert";
import { generateDungeon } from "../js/dungeon.js";
import { SLEEP_DURATION_MS } from "../js/data.js";
import {
  createTrainSession, resolveTrain, applyTrainResult,
  claimPortal, portalBonus, serializeDungeonRun, restoreDungeonRun, canEnterFreshFloor,
  isSleeping, startSleep, wakeUp, applyElapsed,
} from "../js/rules.js";

const base = () => ({
  hp: 30, maxHp: 42, atk: 9, hunger: 80, happy: 70, energy: 90,
  bond: 10, clean: 85, poops: 0, sleep: null, lastSeenAt: 1_000_000,
});
const noPoop = () => 0.99;

// 1) Treino: um resultado por abertura; sessão nova não é resolvida pela antiga
{
  const s = base();
  const a = createTrainSession();
  const r1 = resolveTrain(a, 50, "atk");
  assert.equal(r1.gain, 3);
  assert.equal(resolveTrain(a, 50, "atk"), null, "segundo clique não aplica de novo");
  assert.equal(resolveTrain(a, 50, "atk"), null);
  applyTrainResult(s, r1);
  assert.equal(s.atk, 12, "ganho aplicado uma vez");
  assert.equal(s.energy, 72, "custo de energia uma vez");
  const b = createTrainSession();
  assert.notEqual(b.id, a.id, "sessões têm ids distintos (fechamento agendado confere o id)");
  assert.equal(resolveTrain(b, 90, "atk").gain, 0, "treino novo resolve normalmente");
  console.log("1 treino OK");
}

// 2) Andar salvo: baús abertos e inimigos vencidos sobrevivem a sair/recarregar
{
  const d = generateDungeon(3);
  const player = { x: d.start.x, y: d.start.y, px: d.start.x, py: d.start.y };
  d.chests[0].opened = true;
  d.enemies[0].alive = false;
  const saved = JSON.parse(JSON.stringify(serializeDungeonRun(d, player))); // como no localStorage
  const back = restoreDungeonRun(saved);
  assert.equal(back.dungeon.chests[0].opened, true, "baú continua aberto");
  assert.equal(back.dungeon.enemies[0].alive, false, "inimigo continua vencido");
  assert.deepEqual(back.dungeon.grid, d.grid, "mesmo mapa");
  assert.equal(back.dungeon.floor, 3);
  assert.equal(restoreDungeonRun(null), null);
  assert.equal(restoreDungeonRun({ dungeon: {}, player: {} }), null, "estado inválido é recusado");
  console.log("2 andar salvo OK");
}

// 3) Portal: bônus uma vez só; gate de energia/HP não repete nem pula andar
{
  const d = generateDungeon(2);
  assert.equal(claimPortal(d), portalBonus(2));
  assert.equal(claimPortal(d), null, "pisar de novo não repete o bônus");
  assert.equal(claimPortal(d), null);
  const tired = { ...base(), energy: 5 };
  assert.deepEqual(canEnterFreshFloor(tired), { ok: false, reason: "energy" });
  const hurt = { ...base(), hp: 5 };
  assert.deepEqual(canEnterFreshFloor(hurt), { ok: false, reason: "hp" });
  assert.deepEqual(canEnterFreshFloor(base()), { ok: true });
  // portal resgatado continua marcado depois de salvar/recarregar
  const back = restoreDungeonRun(JSON.parse(JSON.stringify(
    serializeDungeonRun(d, { x: 1, y: 1, px: 1, py: 1 }))));
  assert.equal(claimPortal(back.dungeon), null, "bônus não volta ao recarregar");
  console.log("3 portal OK");
}

// 4) Sono: duração real, recuperação gradual/proporcional, bloqueios via isSleeping
{
  const t0 = 2_000_000;
  const s = { ...base(), energy: 20, hp: 10, lastSeenAt: t0 };
  assert.equal(startSleep(s, t0), true);
  assert.equal(startSleep(s, t0 + 1000), false, "não dorme duas vezes");
  assert.equal(isSleeping(s, t0 + 60_000), true);
  // metade do sono: metade da recuperação (+55 energia, +50% HP)
  applyElapsed(s, t0 + SLEEP_DURATION_MS / 2, noPoop);
  assert.ok(Math.abs(s.energy - 47.5) < 0.6, `energia proporcional: ${s.energy}`);
  assert.ok(Math.abs(s.hp - (10 + Math.ceil(42 * 0.5) / 2)) < 0.6, `HP proporcional: ${s.hp}`);
  // acordar antes mantém o proporcional e encerra
  assert.equal(wakeUp(s, t0 + SLEEP_DURATION_MS / 2, noPoop), true);
  assert.equal(s.sleep, null);
  assert.equal(isSleeping(s, t0 + SLEEP_DURATION_MS / 2), false);
  // sono completo acorda sozinho com recuperação cheia
  const s2 = { ...base(), energy: 20, hp: 10, lastSeenAt: t0 };
  startSleep(s2, t0);
  const { woke } = applyElapsed(s2, t0 + SLEEP_DURATION_MS + 60_000, noPoop);
  assert.equal(woke, true);
  assert.ok(s2.energy >= 74, `energia cheia do sono: ${s2.energy}`);
  assert.equal(s2.sleep, null);
  console.log("4 sono OK");
}

// 5) Tempo fechado: decaimento com teto de 12h, sem matar, relógio atrasado = 0
{
  const t0 = 3_000_000;
  const s = { ...base(), lastSeenAt: t0 };
  applyElapsed(s, t0 + 60 * 60_000, noPoop); // 1h
  assert.ok(Math.abs(s.hunger - (80 - 36)) < 0.01, `fome após 1h: ${s.hunger}`);
  // 48h fora = teto de 12h, necessidades param em 0 e HP intacto
  const s2 = { ...base(), lastSeenAt: t0 };
  const { minutes } = applyElapsed(s2, t0 + 48 * 60 * 60_000, noPoop);
  assert.equal(minutes, 12 * 60, "teto de 12 horas");
  assert.equal(s2.hunger, 0);
  assert.equal(s2.hp, 30, "não mata");
  // relógio atrasado conta zero e não volta o marcador
  const s3 = { ...base(), lastSeenAt: t0 };
  assert.equal(applyElapsed(s3, t0 - 3_600_000, noPoop).minutes, 0);
  assert.equal(s3.hunger, 80);
  assert.equal(s3.lastSeenAt, t0);
  // save antigo sem lastSeenAt: começa a contar sem punir
  const s4 = base(); delete s4.lastSeenAt;
  assert.equal(applyElapsed(s4, t0, noPoop).minutes, 0);
  assert.equal(s4.hunger, 80);
  assert.equal(s4.lastSeenAt, t0);
  console.log("5 tempo fechado OK");
}

console.log("fase0 OK — itens 1 a 5");

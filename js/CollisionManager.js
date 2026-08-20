const LANES = [-2.35, 0, 2.35];

export const CollisionManager = {
  laneOf(x) {
    let best = 1;
    let d = 99;
    LANES.forEach((lx, i) => {
      const dd = Math.abs(x - lx);
      if (dd < d) { d = dd; best = i; }
    });
    return best;
  },

  check(entities, player) {
    const hits = [];
    const pz = player.position.z;
    const py = player.position.y;
    const lane = this.laneOf(player.position.x);

    const armedQuiz = entities.find((e) => e.type === "quiz" && e.armed && !e.resolved);
    if (armedQuiz) {
      if (pz >= armedQuiz.z + 7.2) {
        armedQuiz._laneHit = lane;
        hits.push(armedQuiz);
      }
      return hits;
    }

    for (const e of entities) {
      if (e.taken || e.hit || e.resolved || e.dead) continue;
      if (e.type === "orb" && e.lane === lane && Math.abs(pz - e.z) < 0.85 && py < 2.4) {
        hits.push(e);
        return hits;
      }
      if (e.type === "hazard" && e.lane === lane && Math.abs(pz - e.z) < 0.8 && py < 1.15) {
        hits.push(e);
        return hits;
      }
      if (e.type === "quiz" && !e.armed && pz > e.z - 0.8 && pz < e.z + 2.2) {
        hits.push(e);
        return hits;
      }
      if (e.type === "station" && pz > e.z - 0.9 && pz < e.z + 0.9) {
        hits.push(e);
        return hits;
      }
      if (e.type === "core" && pz > e.z - 0.5 && pz < e.z + 3) {
        hits.push(e);
        return hits;
      }
    }
    return hits;
  },
};

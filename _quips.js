// Hard Bajan quip engine. Picks a line from the right severity bucket.
// ratio = liveDuration / typicalDuration. 1.0 = normal, higher = worse.

const FLOW = [
  "Road runnin' SWEET fuh days — gss 'long boss, no botheration!",
  "Clear road clear mind! Wind down de glass an' enjoy de ride 🌴",
  "FREE UP NICE! Yuh ketch it good, no traffic this side.",
  "Smooth like a Sunday drive — put on some soca an' cruise 🎶",
  "Nothing stoppin' yuh today, sweetheart. Road wide open!",
];
const LIGHT = [
  "Movin' alright, just a lil' company on de road. Easy does it.",
  "Bit of traffic but nothing serious — yuh good, boss.",
  "Road got SOME people on it but it flowin'. Carry on.",
  "Lil' slow but yuh reachin'. No need to vex 😌",
];
const SLOW = [
  "Crawlin' slow like Sunday after church — aise off de gas.",
  "Traffic buildin' up, do. Give yuhself a lil' extra time.",
  "Road gettin' thick — patience, sweetheart, yuh gine reach.",
  "Slow goin' today. Put on a podcast an' settle in a bit.",
];
const JAM = [
  "WUHLOSS! De road ain' movin', it MEDITATIN' 🧘🏾",
  "LOCK OFF! Pack up like Kadooment — carry snacks an' patience.",
  "De traffic VEX today! Lef' now or put on de kettle first.",
  "Road stan' up like it waitin' on de last bell 🔔 yuh ain' reachin' fast.",
  "Every minibus on de island pick TODAY 🚐💨 settle in, boss.",
];

function bucket(ratio) {
  if (ratio < 1.12) return { key: "flow", label: "FLOWING", lines: FLOW };
  if (ratio < 1.30) return { key: "light", label: "MOVING", lines: LIGHT };
  if (ratio < 1.6) return { key: "slow", label: "SLOWING", lines: SLOW };
  return { key: "jam", label: "JAMMED", lines: JAM };
}

// deterministic-ish pick so the same trip in the same minute is stable,
// but varies across trips/time for freshness
function pick(lines, seed) {
  const i = Math.abs(seed) % lines.length;
  return lines[i];
}

function quipFor(liveMin, typicalMin, seedStr = "") {
  const ratio = typicalMin > 0 ? liveMin / typicalMin : 1;
  const b = bucket(ratio);
  let seed = 0;
  const s = seedStr + Math.floor(Date.now() / 60000); // changes each minute
  for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) | 0;
  return { text: pick(b.lines, seed), state: b.key, label: b.label, ratio };
}

module.exports = { quipFor, bucket };

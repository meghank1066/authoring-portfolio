// one-off: give "Sparky fly" and "Little Webster" new colours that don't
// match the cards around them in the visitor log.
//   node scripts/recolour-cards.js           -> shows the plan, changes nothing
//   node scripts/recolour-cards.js --apply   -> saves the new colours
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { MongoClient } = require('mongodb');

const ALL = ['red', 'purple', 'blue', 'green', 'pink', 'yellow', 'moss'];
const TARGETS = [
  { name: 'sparky fly', notAllowed: [] },
  { name: 'little webster', notAllowed: ['purple', 'pink', 'green'] }
];
const WINDOW = 4; // must differ from this many cards either side
const apply = process.argv.includes('--apply');

(async () => {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const col = client.db(process.env.DB_NAME || 'portfolio').collection('sightings');
  const cards = await col.find({}, { projection: { strokes: 0 } }).sort({ createdAt: -1 }).toArray();

  console.log(`\n${cards.length} cards, newest first:`);
  cards.forEach((c, i) => console.log(`  ${String(i).padStart(2)}  ${c.color.padEnd(7)} ${c.name}`));

  for (const t of TARGETS) {
    const hits = cards.map((c, i) => [c, i]).filter(([c]) => (c.name || '').trim().toLowerCase() === t.name);
    if (!hits.length) { console.log(`\nNo card called "${t.name}" found, skipping.`); continue; }
    for (const [c, i] of hits) {
      const near = cards.slice(Math.max(0, i - WINDOW), i + WINDOW + 1).filter(x => x !== c).map(x => x.color);
      let pool = ALL.filter(col => !t.notAllowed.includes(col) && !near.includes(col) && col !== c.color);
      if (!pool.length) pool = ALL.filter(col => !t.notAllowed.includes(col) && col !== c.color && col !== cards[i - 1]?.color && col !== cards[i + 1]?.color);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      console.log(`\n"${c.name}" (#${i}): ${c.color} -> ${pick}`);
      c.color = pick;
      if (apply) await col.updateOne({ _id: c._id }, { $set: { color: pick } });
    }
  }
  console.log(apply ? '\nSaved.' : '\nNothing saved yet. Run again with --apply to save these colours.');
  await client.close();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });

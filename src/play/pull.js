// The settings of a planet's pull. Pieces joined into one planet share them (terrain/planetJoins.js)
export const PULL=['reach','strength','enemies','kartOnly','priority','enable','blend','falloff','drift','shots','entered'];
// Which pieces can become one planet with others: plain terrain, and the Planetoid, which is grass all round. A Log, a Donut, a Pipe or a block
// of stone is always a planet by itself
export const planetsJoin=def=>def?.id==='gravity_planetoid'||!!def?.joins&&(def.joinsAs||def.id)==='terrain_block'&&!!def.planetKind&&!['pipe','loop'].includes(def.planetKind);

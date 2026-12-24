// rooms: [first column, last column, row], walled off on both sides, so you have to dig in and dig out.
// blocks: [column, row, step], pushed in by the builders at that moment. par: holes for the lazy medal.
export const EGYPT = [
  { name: 'Bring your own shovel', par: 2, tips: ['See the gold in the blue room? No door. Get above it, dig, and drop in. Then dig your way out.', 'That’s past you on the left, doing exactly what you did. Get your own gold and don’t bump into him.'],
    ladders: [[4, 0], [22, 0], [13, 3], [8, 6], [18, 6], [13, 9]], granite: [], rooms: [[16, 18, 4]], spawns: [[1, 1], [25, 1]], exit: [13, 1],
    guards: [{ path: [[4, 7], [22, 7]] }], loot: [[[17, 4], [5, 7], [13, 13]], [[2, 4], [21, 7], [10, 10]]] },
];

// The 35 relic icons of the second batch (#11), redrawn from the STS2 icons in vanilla style. Loaded by pixel_art_defs.js, whose
// palettes (R) and item() they use; render them with tools/draw_pixel_art_node.js.
// They are toned by hand: every letter or digit is one flat colour and the outline is drawn in, lighter on the lit side.
module.exports = ({ R, item }) => {
  const jobs = [];
  const relic = (name, rows, tones) => jobs.push(item(name, rows, {}, tones, { outline: 'none' }));

  // Black Blood (starter, Ironclad): burning_blood's drop in purple glass, a black drop at its heart, black bubbles on the rim.
  relic('black_blood', [
    '.......oo.......',
    '......o43O......',
    '......o42O.33...',
    '.....o4322O3kk2.',
    '.....o4322O3kk2.',
    '....o43dd22O22..',
    '...o43dkkd22O...',
    '...o43dgkd22O...',
    '..o43dgkkkd22O..',
    '.3343dgkkkd22O..',
    '3kk32dkkkkd23O..',
    '3kk22dkkkkd23O..',
    '.22O22dkkd23O...',
    '...O12233321O...',
    '....OO1221OO....',
    '......OOOO......',
  ], { o: '#4c2480', O: '#36175a', 1: R.vPurpleWool[2], 2: R.vPurpleWool[3], 3: R.vPurpleWool[4], 4: '#b08ae8', d: '#3a1668', g: '#2a1048', k: '#140824' });

  // Festive Popper (common): a party popper on the diagonal, open mouth to the upper right, starburst label, pull string.
  relic('festive_popper', [
    '................',
    '.......qqqq.....',
    '......o1ccbq....',
    '.....n41cbbbq...',
    '....n4412bbbbq..',
    '...n455822bbbaq.',
    '..o24878522bbaq.',
    '..o255828522aaq.',
    '..o22558285233O.',
    '...o225588966N..',
    '..m782255966N...',
    '..m78823566N....',
    '.o1289M333O.....',
    '.w23OM.OOO......',
    'w.vO............',
    '.v..............',
  ], {
    o: R.fxRed[1], O: '#560e14', q: '#951c22', 1: R.fxRed[4], 2: R.fxRed[3], 3: R.fxRed[2], n: R.skyBlue[1], N: R.skyBlue[0], 4: R.skyBlue[5],
    5: R.skyBlue[4], 6: R.skyBlue[3], m: R.gold[1], M: '#5a3606', 7: R.gold[5], 8: R.gold[4], 9: '#c8891c', a: R.creamShell[5], b: R.creamShell[4],
    c: '#b3a67c', w: '#f4f4f4', v: '#b2ccd1',
  });

  // Strike Dummy (common): a training post with three pegs on a square plank.
  relic('strike_dummy', [
    '.....ooooo......',
    '....oehhheO.....',
    '....oegggeO.....',
    '.ooooleeesOoooo.',
    'olmmolmlmsdmmeeO',
    'odssolmlmddssegO',
    '.OOOolmlmsdddeeO',
    '....olmlmsOOOOO.',
    '..ooolmlmsO.....',
    '.oeemsdlmsO.....',
    'oeegsddlmsO.....',
    'oeedOOlmmsOoooo.',
    '.OOoolmmmsdllllO',
    '.ollllddddlllsO.',
    'ommmmmmmmmmmsO..',
    '.OOOOOOOOOOOO...',
  ], { o: '#553e1e', O: '#392a12', d: '#5c441f', s: '#745729', m: '#8f6d38', l: '#ad884a', e: '#c9a466', g: '#a07b44', h: '#dcbd86' });

  // Akabeko (uncommon): the red papier-mache ox facing left, horned head hanging in front of a dark neck hole, spot on the rump.
  relic('akabeko', [
    '................',
    '.........oooo...',
    '.k...k.oohhhloo.',
    '.kk.kkohhlllmmO.',
    '.ollllklllllmwmO',
    'owwlwwkklllmwkkO',
    'owklwkmkkmmmwkkO',
    'olllllmkkmmmmwsO',
    'okmkmmmkkmmmmmsO',
    'ommwwwwkmmmmmssO',
    '.osssssOmmmmsssO',
    '..OOOOOsmmsssssO',
    '......OsmsOOsssO',
    '......OsmO..OsdO',
    '.......OO....OO.',
    '................',
  ], { o: '#5e1a22', O: '#430f18', d: '#7e2430', s: '#a5303c', m: '#c63c42', l: '#de5540', h: '#f0784a', k: '#2e0f16', w: '#e6eef6' });

  // Horn Cleat (uncommon): a steel-blue boat cleat, a tilted bar with two screw holes on a short pierced base.
  relic('horn_cleat', [
    '................',
    '.............oo.',
    '..........ooohhO',
    '......oooohhhllO',
    '.ooooohhhhkkllmO',
    'ohhhhhlllllllmmO',
    'owhhkklllllmmOO.',
    'ollllllmmmmsO...',
    'OmmmmmmkkksO....',
    '.OOOOsmkkksoo...',
    '....osmkkkhhho..',
    '...ohhhhhhllmO..',
    '...ollllllmmsO..',
    '...OmmmmmssOO...',
    '....OOOOOOO.....',
    '................',
  ], { o: '#2b4656', O: '#1e303b', k: R.alloy[1], s: R.alloy[2], m: R.alloy[3], l: R.alloy[4], h: R.alloy[5], w: R.alloy[6] });

  // Kusarigama (uncommon): a sickle with a steel ferrule and butt, a weighted chain swinging from the end of the handle.
  relic('kusarigama', [
    '......ooooo.....',
    '.....owwhhhoo...',
    '.....oohhhhhhO..',
    '.....ohlmmlhhhO.',
    '.....olmOOmlhhO.',
    '....b43B..OmlhhO',
    '....b42B...OmlhO',
    '...b43B.....OmhO',
    '...b32B......mlO',
    '..b43B...csc.OlO',
    '..b32B..sC.Cs.O.',
    '.b43B...cC..c...',
    '.b32B..sC..ohO..',
    'ohlO...cC.ohlmO.',
    'olmO..sC..olmsO.',
    '.OOscsC....OOO..',
  ], {
    o: '#4a4e4e', O: '#2e3232', w: '#f2f7f4', h: '#d8e0dc', l: '#b9c4c0', m: '#93a09e', s: '#6b7878', c: '#c4ced0', C: '#3a4042', b: R.vWood[1],
    B: '#33260f', 2: R.vWood[2], 3: R.vWood[3], 4: R.vWood[4],
  });

  // Miniature Cannon (uncommon): a gunmetal barrel pointing to the upper left, a spoked wheel in front.
  relic('miniature_cannon', [
    '...oooo.........',
    '..ohhhlo........',
    '.ohkkklmo.......',
    'ohkkkKlso.......',
    'ohkkKlslo.......',
    'ohkKlssmlo......',
    'olllsddsmlo.....',
    '.odds44433mo....',
    '..oo4KK3dd3mo...',
    '...4KKK3ddd2mo..',
    '...3KKK3Kdd2lmo.',
    '...333343322smo.',
    '...3KKK3KKK2dso.',
    '...3KKK2KKKaOO..',
    '....2KK2KKa.....',
    '.....22aaa......',
  ], {
    o: '#23282e', O: '#191c21', k: '#121418', K: '#1f2328', d: '#2e333a', s: '#40464e', m: '#565e67', l: '#6b747f', h: '#8a939e', a: R.ashWood[3],
    2: R.ashWood[4], 3: R.ashWood[5], 4: '#ba8c5c',
  });

  // Ornamental Fan (uncommon): an open purple folding fan; dark-red ribs meet at the lower right.
  relic('ornamental_fan', [
    '................',
    '......OO.OOO....',
    '.....OlmolmmOO..',
    '...OOnlmnlmmnlo.',
    '..Ommnlmnlmmnlo.',
    '.Olmmnlmnlmnlmmo',
    '.Onlmmnrnrmnrmmo',
    '.Omnlmnrnrnrnmrq',
    'Ommmnrnrnrnrnrq.',
    'OlllmnrnrRrnrq..',
    'OnnnlrrrRRrrq...',
    'OmmmnnrrRRrq....',
    'QrrrrrrrrRq.....',
    '.qqqqqqqqttqq...',
    '........Qtttq...',
    '.........qqq....',
  ], {
    l: R.amethyst[6], m: '#a968e0', n: R.vPurpleWool[4], r: R.berry[3], R: R.berry[2], t: R.berry[4], O: R.vPurpleWool[2], o: R.vPurpleWool[1],
    Q: R.berry[2], q: R.berry[1],
  });

  // Parrying Shield (uncommon): a round steel buckler with an off-centre teardrop boss and four rivets. Digits are ramp steps.
  relic('parrying_shield', [
    '....OOOOOO......',
    '...O555544oo....',
    '..O530322243o...',
    '.O53321111123o..',
    'O430215555113o..',
    'O4321565544552o.',
    'O4321655444302o.',
    'O4221554433202o.',
    'O3221443332012o.',
    'O3221333220122o.',
    '.o322132201202o.',
    '.o32221001222o..',
    '..o322222202o...',
    '...oo322222o....',
    '.....oooooo.....',
    '................',
  ], { ...R.bladeSteel, O: '#4c535c', o: '#363c42' });

  // Ripple Basin (uncommon): a wooden bowl of teal water with ripple rings.
  relic('ripple_basin', [
    '................',
    '................',
    '....OOOOOOOO....',
    '..OOwwwwwwvvoo..',
    '.Owwiiiiiiiivvo.',
    'Owii11111111iivo',
    'Ow122344443221vo',
    'Ow235421124432vo',
    'Oww4334444334wvo',
    '.oww44333344wvo.',
    '.obbwwwwwwwwbio.',
    '..ovbbbbbbbiio..',
    '...oobbbbiioo...',
    '.....oooooo.....',
    '................',
    '................',
  ], {
    w: R.bronzeFacet[4], v: R.bronzeFacet[3], b: R.bronzeFacet[2], i: R.bronzeFacet[1], 1: '#22736d', 2: '#349a92', 3: '#4fbfb1', 4: '#86e3d5',
    5: '#c9f8ee', O: '#69411f', o: '#4c2f16',
  });

  // Sparkling Rouge (uncommon): a lipstick on the diagonal, red tip to the upper left, fluted gold tube. Digits are ramp steps.
  relic('sparkling_rouge', [
    '................',
    '.OOO............',
    'ObceOO..........',
    'ObcwpeOO........',
    '.obpcceeO.......',
    '.oabbcc65U......',
    '..oabb4565UU....',
    '...oa3345266U...',
    '....u23326655U..',
    '.....u22664355U.',
    '......u46244355U',
    '......u43324435u',
    '.......u3332443u',
    '........u33324u.',
    '.........u332u..',
    '..........uuu...',
  ], {
    a: R.berry[3], b: R.berry[4], c: R.berry[5], e: R.berry[6], w: '#ffffff', p: '#ffa3ba', ...R.bronze, O: R.berry[2], o: R.berry[1], U: R.bronze[2],
    u: R.bronze[1],
  });

  // Paper Phrog (uncommon, Ironclad): a lime-green origami frog, flat facets with crisp folds.
  relic('paper_phrog', [
    '................',
    '..OOO....OOO....',
    '.Ohllo..Olhho...',
    '.OlkloOOOlkhho..',
    '.Olllllllllhhho.',
    '.Onnlllllllhhho.',
    'Ohmmnnllllllhho.',
    'Ohmmmmnnllllhko.',
    'Ohmmmmmmnnllkdo.',
    'Ohmmmmmmmmnkddo.',
    'Okhhhhhhhhkoddlo',
    '.ookkddlhoo.olho',
    '..Okddlho...oho.',
    '.Okdlhoo.....o..',
    '.Olhoo..........',
    '..oo............',
  ], { h: R.vLime[5], l: R.vLime[4], m: R.vLime[3], n: R.vLime[2], d: R.leaf[3], k: R.leaf[2], O: R.vLime[1], o: R.leaf[1] });

  // Self-Forming Clay (uncommon, Ironclad): a cube of red-brown clay, an arm with an open hand growing out of its left side.
  relic('self_forming_clay', [
    '...O.O..........',
    '.OOtohoOO.......',
    'Ohotototho......',
    'Otototoffo......',
    'Ohtttfffo.......',
    '.OhttffooOOOOOO.',
    '.Ohtfootttttttso',
    'Ohtfo.Ottttttsso',
    'Ohfo..Oeeefffsso',
    'Ohfo..Oeefffmsso',
    'Ohtfo.Oeffffmsdo',
    '.ohtfooffmmffsdo',
    '..ohttffffffmsdo',
    '...ohtffffmmmsdo',
    '..Ohttffmmffmsdo',
    '..oooooooooooooo',
  ], { h: '#cf8a6c', t: '#b56f53', e: '#a4604a', f: '#985642', m: '#834737', s: '#6b382b', d: '#582d22', O: '#5e3125', o: '#45231b' });

  // Twisted Funnel (uncommon, Silent): a pale yellow-green funnel, tilted, with a ring handle and a thin bent spout.
  relic('twisted_funnel', [
    '...........OOO..',
    '........OOOhhho.',
    '......OOhhjiihbo',
    '.....Ohhjiiikhbo',
    '....Ohjiiikkhbbo',
    '...Ohjiiikkkhbco',
    '...Ohiiikkhhbbo.',
    '.OOOhhhhhhbbbco.',
    'Obbbobbbbbbccdo.',
    'Ob..obbbccccdo..',
    'Ob..oodccccddo..',
    '.occo.oocbcdo...',
    '..oo....ohbdo...',
    '.........ohcdo..',
    '..........ohbko.',
    '...........ooo..',
  ], { h: '#f8f7c0', b: '#e2e294', c: '#c6c670', d: '#a0a04e', j: '#a9a85e', i: '#8f8e48', k: '#5a5826', O: '#6f6c30', o: '#4c4a18' });

  // Beating Remnant (rare): a knot of cut blood vessels. Wide tube from the upper right to the lower left, two drooping side branches, pink veins.
  relic('beating_remnant', [
    '..........kkkkk.',
    '...kkk...k56554o',
    '..k565k..k5DDD4o',
    '.kD4454k.k5DDE3o',
    '.kEoo354k.k5543o',
    '..o..o354kk6543o',
    '...kkk354k6543o.',
    '.kk6555436554po.',
    'kD554p436554p2o.',
    'kE4oo3p4555p2o..',
    '.okkk3p5554p2o..',
    '.k56545554p32o..',
    'k5DDD5544p32o...',
    'k6DDDE54332o....',
    '.o5DE4332oo.....',
    '..ooooooo.......',
  ], { k: '#3d566b', o: '#2b3d4c', D: '#1d2a31', E: '#33444d', 2: '#57788e', 3: '#6c91b0', 4: '#82a9d0', 5: '#9cc0e8', 6: '#c4dcf6', p: '#f08ca2' });

  // Captain's Wheel (rare): a ship's wheel from the front. Teal rim, eight crimson spokes with handles, orange studs and hub.
  relic('captains_wheel', [
    '.......Mm.......',
    '.......Mm.......',
    '..MM.TTTTTt.Mm..',
    '..MmTAAGgaatmn..',
    '...TAA.Mm.aat...',
    '..TAAm.Mm.mabt..',
    '..TA..mAam..bt..',
    'MMTGMMAGgbMmgtMm',
    'mmTgmmaghbmnhtmn',
    '..Ta..mbbm..bt..',
    '..tabm.Mm.mbbt..',
    '...tab.Mm.bbt...',
    '..MmtabghbbtMm..',
    '..mn.tttttt.mn..',
    '.......Mm.......',
    '.......mn.......',
  ], {
    T: '#4a8f99', t: '#2b5f6b', A: '#a9e2e0', a: '#7cc6ca', b: '#5fabb3', M: '#a34f70', m: '#7e3a56', n: '#54283c', G: '#ffd98c', g: '#f0a840',
    h: '#b86f22',
  });

  // Kunai (rare): a dark steel diamond blade pointing down-left with a bright ridge, a cloth-wrapped grip and a ring.
  relic('kunai', [
    '............ccc.',
    '...........cL.dk',
    '...........c...k',
    '...........cd.dk',
    '..........xwkkk.',
    '.........xWX....',
    '........xwX.....',
    '...kkkkkWX......',
    '...klccLo.......',
    '..kllcLdo.......',
    '..kllHddo.......',
    '..klHmmdo.......',
    '..kHmmmoo.......',
    '.kHoooo.........',
    '.oo.............',
    'o...............',
  ], {
    k: '#2f404c', o: '#223039', H: '#c3d6df', L: '#94adb9', l: '#768f9d', c: '#5f7a89', m: '#4f6775', d: '#3e525f', w: '#dcb983', W: '#b18550',
    x: '#8a5f36', X: '#5a3a20',
  });

  // Stone Calendar (rare): a faceted stone. The front face is a five-sided window with carved gold-olive lines.
  relic('stone_calendar', [
    '......kk........',
    '.....kLAkk......',
    '....kLgAaakk....',
    '...kLDDgAaaeo...',
    '..kLDdgDgAaebo..',
    '.kLDddgDdgAebeo.',
    'kLggDdgDdGgAAao.',
    'kLDDggggGDdgbbo.',
    'oLDdddgDdddgbo..',
    '.oLDddgDddgbco..',
    '.oLDdggGDdgbco..',
    '.oLLgDgDGGbco...',
    '..oLDdgDdGbco...',
    '..oLgggggGbo....',
    '...oooooooo.....',
    '................',
  ], {
    k: '#4f4b38', o: '#332f24', L: '#cdbf84', g: '#a89b6c', G: '#86794c', D: '#2f2c23', d: '#454132', A: '#a09b83', a: '#89856f', e: '#777360',
    b: '#625e4c', c: '#524e3e',
  });

  // Demon Tongue (rare, Ironclad): a pink tongue on the diagonal, ruffled on both sides of a groove, forked at the lower left.
  relic('demon_tongue', [
    '........kkk.....',
    '.......kihgo....',
    '.....kkkhhffoo..',
    '....kihghgedgkk.',
    '....khhegfdchfk.',
    '...kkhfegdcihfeo',
    '..khghfeecigfeeo',
    '..kgfgfdcheeeddo',
    '..kgfgdcihhgfoo.',
    '..kffecigfeedo..',
    '...ofecfeddoo...',
    '..khfchgeoo.....',
    '.khfookfeo......',
    '.kgo..ohfo......',
    '.kfo.ohgo.......',
    '..o.oooo........',
  ], { k: '#72263f', o: '#5a1c34', c: '#83304c', d: '#a14460', e: '#bc5672', f: '#d2667f', g: '#e2839a', h: '#f0a5b7', i: '#fbcfd9' });

  // Paper Krane (rare, Silent): STS2's folded crane. Head and long neck left, tail spike up-right, wings hanging; flat facets.
  relic('paper_krane', [
    '...kk.........kk',
    '..kLHk.......kSo',
    '.kSkLk.......kSo',
    'kSk.kLk.....kDSo',
    'kk..kLk.....kDSo',
    '....kSLk...kDSo.',
    '....kSLk...kDSo.',
    '....kSLLkkkDSo..',
    '...kkSLLMMMMLo..',
    '..kSDSLLoSSSSo..',
    '.kSSDSLoHHHHLLo.',
    'kSSSDSLoMMMSLLo.',
    'ooooDSLooMMMSLLo',
    '....oSo..ooMMSLo',
    '.....o.....ooMLo',
    '.............ooo',
  ], { k: '#8c7244', o: '#6e5532', H: '#fffbd4', L: '#fbeea0', M: '#ecd582', S: '#cfb06c', D: '#a78556' });

  // Belt Buckle (shop): a two-lobed buckle of patinated copper. Slot on the left, prong lying across the right opening.
  relic('belt_buckle', [
    '................',
    '.kkkk....kkkk...',
    'k5654k..k5654o..',
    'k54333oo44cC33o.',
    'k53..4432..C32o.',
    'k53..4432...32o.',
    'k53..5221...2oo.',
    'k43..3666555554o',
    'k43..3555444443o',
    'k42..4111...1oo.',
    'k42..3322...32o.',
    'k42..3322..332o.',
    'kC4433oo444332o.',
    'oCc32o..o3322o..',
    '.oooo....oooo...',
    '................',
  ], { k: '#2c5a5d', o: '#1f444a', 1: '#305f62', 2: '#3d7776', 3: '#4e8f8c', 4: '#66a8a3', 5: '#8bc8c0', 6: '#c4e9e1', c: '#6b6f55', C: '#8f8260' });

  // Mystic Lighter (shop): STS2's gold lighter stood upright with the lid flipped open; engraved sun, pierced chimney, blue flame.
  relic('mystic_lighter', [
    '....b...........',
    '....bb...ooooo..',
    '...bccb..ohhhlO.',
    '...bccb..olmmsO.',
    '..bcwwcb.olmmsO.',
    '..bcwwcb.olmmsO.',
    '..opOpOpoolmmsO.',
    '..oOpOpOoossssO.',
    '.ohhhlllmOOOOO..',
    '.olkmkmksO......',
    '.olmkkkmsO......',
    '.olkkhkksO......',
    '.olmkkkmsO......',
    '.oskmkmksO......',
    '..OOOOOOO.......',
    '................',
  ], {
    O: '#6b4108', o: '#8f5a0e', k: R.gold[2], s: R.gold[3], m: R.gold[4], l: R.gold[5], h: R.gold[6], p: '#f6e2a4', b: '#1f4aa6', c: '#3a8cf0',
    w: '#a4ecff',
  });

  // Daughter of the Wind (event): a doll with a blonde bob, red cheeks and lips, hands clasped over a blue dress.
  relic('daughter_of_the_wind', [
    '.......oooooo...',
    '.....oohHHhhhoo.',
    '....ohHHhhhhhhho',
    '...ohhhfhffhhhso',
    '...ohfffffffhhsO',
    '...ohfkfffkfFhsO',
    '..ohhfkfffkfFhsO',
    '..ohsrfRRffrFsso',
    '..ohOOffffFOhssO',
    '..oO.nwwwwnOOsO.',
    '....nBbwwbDn.O..',
    '...nBbDbbDbDn...',
    '...nBbwffwbDn...',
    '..nBbbbffbDbDn..',
    '.nBbbBbbbDbbDDn.',
    '.nnnnnnnnnnnnnn.',
  ], {
    O: R.ixBrown[1], o: R.ixBrown[2], s: R.ixBrown[4], h: R.ixBrown[5], H: R.ixBrown[6], f: '#f6ddd6', F: '#dcb8b8', k: '#2e2838', r: '#e07068',
    R: '#c4302c', n: '#152a66', D: '#1f3f96', b: '#3058c0', B: '#4a7ce0', w: '#f2f0ee',
  });

  // Mr. Struggles (event): a purple voodoo doll with button eyes, a stitched mouth and a yellow patch, arms held out for a hug.
  relic('mr_struggles', [
    '.....ooooo......',
    '...ooHHLLoo.....',
    '..oHHLLLYyYo....',
    '..oHLLLLykyMO...',
    '..oLYyYLYyYMO...',
    '..oLykyLLMMSO...',
    '..oLYyYLLMxSO...',
    'oo.oLLLLtxMO.oo.',
    'oLooLxtxMMSOoLO.',
    'oLLoOMMMSOOoLMO.',
    '.oLLLOOOOLLLMO..',
    '..oLLLLLyYMMO...',
    '...OOLLLYyOO....',
    '...oLLMOLMMO....',
    '...OMMSOMMSO....',
    '....OOO.OOO.....',
  ], {
    O: R.necroPurple[2], o: R.necroPurple[3], x: R.necroPurple[1], k: R.necroPurple[4], t: R.necroPurple[4], S: R.necroPurple[5], M: R.necroPurple[6],
    L: '#c69fda', H: '#dcc0ea', Y: '#c9b42e', y: '#f4ea62',
  });

  // Mighty Wings (event): a flexed, muscular arm that turns into a white feathered wing at the shoulder.
  relic('mighty_wings', [
    '................',
    '..............q.',
    '...oooo.....qqWQ',
    '..oAoAoo...qWWWQ',
    '..oAoAoO..qWWWGQ',
    '.oAATTSO..qWWGQ.',
    '.oATTSO..qWGGWWQ',
    '.oATSOoo.qGWWWWQ',
    '.oATSOAAoWWWWGQ.',
    '.oATSOATTWWGGWQ.',
    '.oATTSATTTGWWWQ.',
    '.oATTTTTTTWWWQ..',
    '.oTTTTTTTSWGQ...',
    '..OSTTTSSSWQ....',
    '...OOOOOOOO.....',
    '................',
  ], {
    O: R.boneOrange[0], o: R.boneOrange[1], S: R.boneOrange[3], T: R.boneOrange[4], A: '#ecb984', Q: R.steel[2], q: R.steel[3], G: '#b4bcc6',
    W: '#ffffff',
  });

  // Royal Poison (event): a glossy red pill on a tufted dark-red cushion in a round teal-grey dish.
  relic('royal_poison', [
    '......oooo......',
    '.....oLLRRo.....',
    '....oLwRRRDo....',
    '..oooLwRRRDooo..',
    '.orcoRRRRDDorco.',
    'osscoRRRDDDosscO',
    'orrcsoDDDDosrrcO',
    'qrccssooooscrccQ',
    'qUccssrrrcsscCtQ',
    'qUTCsrrccccsCTtQ',
    'qUTTTCCCCCCTTTtQ',
    'qUTTTTTTTTTTTTtQ',
    '.qTTTTTTTTTTTtQ.',
    '..qqTTTTTTTtQQ..',
    '....qqQQQQQQ....',
    '................',
  ], {
    O: '#3a080c', o: R.lacquer[1], s: R.lacquer[1], C: R.lacquer[2], c: '#a01a21', r: '#c23a40', D: '#b01410', R: '#e8261e', L: '#ff5a48',
    w: '#ffd8d0', Q: '#20363a', q: '#2f4a4f', t: '#46686d', T: '#5f878c', U: '#82a8ab',
  });

  // Sword of Jade (event): one piece of jade; a broad blade with a light rim round a recessed face, hooked guard, round pommel.
  relic('sword_of_jade', [
    '............oooO',
    '...........oeefO',
    '..........oennfO',
    '.........oenmlfO',
    '........oenmlfO.',
    '..ooo..oenmlfO..',
    '.oemo.oenmmfO...',
    '.omo.oenmmfO....',
    '.oemoenmmfO.....',
    '..oemmnmfO......',
    '...ommmfO.......',
    '...omnnO.OO.....',
    '.oomOOnnOnO.....',
    'oemO..OnnnO.....',
    'omnO...OOO......',
    '.OO.............',
  ], { O: '#17451f', o: '#2a6a34', n: '#4aa352', m: '#62bb64', l: '#7fd07c', f: '#93e286', e: '#c4f7ae' });

  // Bath Towel (event): an ice-blue towel folded in three, so its front edge runs in an S; a darker stripe before each end.
  relic('bath_towel', [
    '................',
    '.....ooooooooo..',
    '...oohhwwwbbwwO.',
    '..ohhhwwwwbbwmO.',
    '.ohhwwwwwbbwwmO.',
    '.owwwwwwwbbwmsO.',
    '.ommmmmmmddmsO..',
    '.Osddddddddddo..',
    '..owwwwwwwwwwwo.',
    '..Osmmmmmmmmmmmo',
    '.oooddddddddsmmO',
    'ohwbbwwwwwwwmmmO',
    'owwbbmmmmmmmmsO.',
    'OmmddsssssssOO..',
    '.OOOOOOOOOOO....',
    '................',
  ], { O: '#3f6478', o: '#5d879b', d: '#6f98ac', b: '#7fabc2', s: '#9dc0cf', m: '#bcd9e4', w: '#dceef4', h: '#f2fafc' });

  // The Boot (event): STS2's pale verdigris boot, wide cuff, big round toe, a golden wind-up key at its heel.
  relic('the_boot', [
    '................',
    '....ooooooo.....',
    '...oojjjjjoO....',
    '...olooooomO....',
    '...ohhllmmsOkk..',
    '...ollmmmmskYyk.',
    '....OddddddY..yk',
    '..oooolmmskY..gk',
    '.olllollmYyyYyk.',
    'ohhlllolmmkY..yk',
    'ohlllllommky..gk',
    'olllllmmssdkygk.',
    'olmmmmmmssdOkk..',
    'OmmmmmssOddO....',
    '.OOOOOOO.OOO....',
    '................',
  ], {
    h: '#d6f6cc', l: '#b0e8a6', m: '#8fd38b', s: '#6bb272', d: '#4d8f5b', // verdigris
    j: '#40784f', o: '#33694a', O: '#214b34', // inside of the cuff, outline
    Y: R.gold[5], y: R.gold[4], g: R.gold[3], k: R.gold[1],
  });

  // Wongo Customer Appreciation Badge (event): a dark-red plaque cut like a gem, one flat tone per facet, bold white W.
  relic('wongo_badge', [
    '................',
    '....ooooooo.....',
    '...ohaaaaamo....',
    '..ohbaaaaammO...',
    '.ohbfffffffmmO..',
    'obbfwwfwfwwfmmO.',
    'ommfwwfwfwwfddO.',
    '.ommfwwwwwfddO..',
    '.ommfwwfwwfddO..',
    '..ommfffffddO...',
    '..ommfffffddO...',
    '...omooooodO....',
    '...ooooooooO....',
    '....OOOOOOO.....',
    '................',
    '................',
  ], {
    h: '#f3b3a8', b: '#e07a71', a: '#cb4c4b', m: '#b1373a', // lit bevel
    f: '#992127', w: '#f7e9e5', // face, letter
    d: '#7a181d', o: '#601118', O: '#430a0f', // dark bevel, outline
  });

  // Wongo's Mystery Ticket (event): a red ticket with all four corners bitten, a printed teal frame and the W, on a 1:4 slope.
  relic('wongos_mystery_ticket', [
    '................',
    '........oooooO..',
    '....ooooaaaaaO..',
    '..ooaaaattttTO..',
    '..oattttrrrrrTOO',
    '..otrrrrwrwwrTbO',
    'ootrwwrwwrwwrTbO',
    'oatrwwrwwwwrrTbO',
    'oatrrwwwrwwrrTOO',
    'oatrrwwrrrrrTO..',
    'ootrrrrrTTTTbO..',
    '..otTTTTbbbbOO..',
    '..obbbbbOOOO....',
    '..oOOOOO........',
    '................',
    '................',
  ], {
    a: '#c5383a', r: '#b52a2e', b: '#9a2228', o: '#741418', O: '#4c0c10', // red paper
    t: '#8bdbdd', T: '#5fb2bb', w: '#faefeb', // printed frame and letter
  });

  // Diamond Diadem (ancient): a silver tiara, five pearls standing on its openwork rim, a large diamond in the middle.
  relic('diamond_diadem', [
    '................',
    '.......oO.......',
    '......owwO......',
    '......owpO......',
    '...ooollmmOOO...',
    '..owwolssmOwwO..',
    '..owplsoOsmwpO..',
    '.oolsooabOOsmOO.',
    'owwls.aabb.smwwO',
    'owpl..aabb..mwpO',
    'olls..ccee..smmO',
    'ollss.ccee.ssmmO',
    'olwlwlscesmwmwmO',
    'olsooooOOOOOOsmO',
    '.oo..........OO.',
    '................',
  ], {
    l: R.shurikenSteel[7], m: R.shurikenSteel[6], s: R.shurikenSteel[5], o: R.shurikenSteel[2], O: R.shurikenSteel[1],
    w: R.vBone[5], p: '#d3d3c6', // pearls
    a: '#d5fff6', b: '#8cf4e2', c: '#4aedd9', e: '#20c5b5', // vanilla diamond item
  });

  // Sai (ancient): STS2's steel-blue dagger pointing up-left, long centre prong, two horn-shaped side prongs, yellow wrapped grip.
  relic('sai', [
    '.o.........o....',
    'olo.......olO...',
    '.olo......olO...',
    '.ohmoo....olmO..',
    '..ohmso....omO..',
    '...ohmsoo..omsO.',
    '....olmsdo.omsO.',
    '.....olmsdomsO..',
    '.....ollmsmsO...',
    '......olmhsO....',
    '.ooo...omsGyk...',
    'olllooomsOYYGk..',
    '.OOmmmmsO.kGYyk.',
    '...OOssO...kYGyK',
    '.....OO.....kYyK',
    '.............KK.',
  ], {
    h: R.alloy[7], l: R.alloy[6], m: R.alloy[5], s: R.alloy[4], d: R.alloy[3], o: R.alloy[2], O: R.alloy[1],
    Y: '#f3cd62', y: '#dba638', G: R.gold[2], k: R.gold[1], K: '#5a370a', // cloth, more matte than gold
  });

  // Throwing Axe (ancient): a red one-piece axe head with a flared edge, notched at the back, three round holes, dark-grey wrapped handle.
  relic('throwing_axe', [
    '................',
    '..........oooo..',
    '.....oooooHrrEO.',
    '....oHHHrrrrreEO',
    '...oHrOrOrOrreeO',
    '...ooorrrrrrreeO',
    '.....orrddrrreeO',
    '.....orrdOOrreO.',
    '....psssP.OreO..',
    '...piusP...OO...',
    '...psssP........',
    '..piusP.........',
    '..psssP.........',
    '.piusP..........',
    '.psssP..........',
    '..PPP...........',
  ], {
    H: R.redBone[4], r: R.redBone[3], d: R.redBone[2], o: R.redBone[1], O: '#47110f',
    E: '#ea9d92', e: '#d5705f', // ground edge
    i: '#877c7e', u: '#695f62', s: '#4b4346', p: '#353032', P: '#262123', // wraps
  });

  // Circlet (special): a pale-green metal band seen slightly from above, two small blue gems and a pendant at the front.
  relic('circlet', [
    '................',
    '....oooooooo....',
    '..oolhhhllllOO..',
    '.ohlkkkkkkkkmmO.',
    'ohlKKKKKKKKKKmmO',
    'olK..........KmO',
    'oll..........msO',
    '.ollm......mmsO.',
    '..oBblh..mmBbO..',
    '...oomhllmsOO...',
    '.....OohlOO.....',
    '.......oO.......',
    '......oCBO......',
    '......oBbO......',
    '.......OO.......',
    '................',
  ], {
    h: R.ixPale[5], l: R.ixPale[4], m: R.ixPale[3], s: R.ixPale[2], o: R.ixPale[1], O: '#31503d',
    k: '#568a7c', K: '#3f6e66', // inner wall at the back
    C: R.vLapis[5], B: R.vLapis[4], b: R.vLapis[2],
  });

  return jobs;
};

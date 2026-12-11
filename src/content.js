export const worlds = ["地球", "月", "太陽系", "深宇宙"];
export const plants = [
  "朝露ベル",
  "折紙すみれ",
  "星針草",
  "風読みラン",
  "灯台ポピー",
  "月舟ユリ",
  "雨音ミント",
  "紙風車草",
];
export const themes = { spring: "春の温室", moon: "月夜の庭", autumn: "秋の小径" };
function lines(s) {
  return s
    .trim()
    .split("\n")
    .map((l) => l.split("|"));
}
export const cosmos = lines(`
青い水の星|あおいみずのほし|地球の表面の約7割を海が覆っています。
雲の白い渦|くものしろいうず|地球を包む大気の中で、雲が生まれます。
空気の毛布|くうきのもうふ|大気は地表の温度を保つ役割をもっています。
朝を運ぶ自転|あさをはこぶじてん|地球が回ると、太陽に照らされる場所が移ります。
一年の旅|いちねんのたび|地球は約365日かけて太陽を一周します。
傾いた地軸|かたむいたちじく|地軸の傾きが、季節の変化を生みます。
磁場の盾|じばのたて|地球の磁場は太陽風の粒子の多くをそらします。
岩の地面|いわのじめん|地球は固い表面をもつ岩石惑星です。
月の足あと|つきのあしあと|月には風がほとんどなく、足あとは長く残ります。
光を返す月|ひかりをかえすつき|月面が太陽の光を反射して、夜空に輝きます。
丸いくぼみ|まるいくぼみ|月のクレーターの多くは天体の衝突でできました。
月の海を渡る|つきのうみをわたる|月の「海」は、昔の溶岩が固まった暗い平原です。
軽くなる一歩|かるくなるいっぽ|月面の重力は地球の約6分の1です。
満ち欠けの窓|みちかけのまど|日光が当たる半球のうち、地球から見える部分が変わります。
同じ顔の月|おなじかおのつき|月の自転と公転の周期はほぼ等しく、同じ側が地球を向きます。
影に眠る氷|かげにねむるこおり|月の極には、太陽光の届かない場所に水の氷があります。
水星の短い年|すいせいのみじかいとし|水星は八つの惑星の中で最も速く太陽を一周します。
厚い雲の金星|あついくものきんせい|金星には厚い大気があり、地表は水星よりも高温です。
赤い砂の火星|あかいすなのかせい|火星の赤い色は、地表にある酸化鉄に由来します。
木星のしま模様|もくせいのしまもよう|木星の雲は、風がつくる明暗の帯に分かれて見えます。
氷の粒の輪|こおりのつぶのわ|土星の輪は、おもに無数の氷の粒でできています。
横向きの自転|よこむきのじてん|天王星は、公転面に対してほぼ横倒しの姿勢で回ります。
遠くの海王星|とおくのかいおうせい|海王星は、太陽系の八惑星のうち最も外側を回ります。
太陽の家族|たいようのかぞく|惑星も小惑星も、太陽の重力を受けて軌道を巡ります。
星が生まれる雲|ほしがうまれるくも|ガスやちりの雲の一部が重力で縮むと、星が生まれます。
光の長い旅|ひかりのながいたび|遠い星を見るとき、昔そこから出た光を見ています。
青く熱い星|あおくあついほし|青い恒星は、赤い恒星よりも表面温度が高い傾向があります。
水素の炉|すいそのろ|太陽の中心では、水素が核融合してヘリウムになります。
ふくらむ赤い星|ふくらむあかいほし|太陽のような星は、進化すると赤色巨星になります。
小さな白い芯|ちいさなしろいしん|白色矮星は、太陽のような星が外層を失った後に残る中心部です。
重い星の最期|おもいほしのさいご|大質量星の中には、一生の終わりに超新星爆発を起こすものがあります。
銀河の星々|ぎんがのほしぼし|太陽は、天の川銀河に属する恒星の一つです。
`).map(([text, reading, note], i) => ({
  id: "c" + i,
  text,
  reading,
  note,
  world: Math.floor(i / 8),
}));
export const garden = lines(`
風をひとさじ|かぜをひとさじ
雨粒の手紙|あまつぶのてがみ
朝をほどく芽|あさをほどくめ
葉っぱの小舟|はっぱのこぶね
土の匂い|つちのにおい
光のポケット|ひかりのぽけっと
月をすくう花|つきをすくうはな
根っこの散歩|ねっこのさんぽ
種の背伸び|たねのせのび
小石のまくら|こいしのまくら
森の小さな鍵|もりのちいさなかぎ
夜明けのしずく|よあけのしずく
草笛の返事|くさぶえのへんじ
蝶の寄り道|ちょうのよりみち
空色の植木鉢|そらいろのうえきばち
芽吹きの合図|めぶきのあいず
木陰で深呼吸|こかげでしんこきゅう
葉脈をたどる|ようみゃくをたどる
雨上がりの椅子|あめあがりのいす
水面の窓|みなものまど
雲形の花びら|くもがたのはなびら
指先に春が来る|ゆびさきにはるがくる
夕焼けのじょうろ|ゆうやけのじょうろ
窓辺の小さな森|まどべのちいさなもり
風待ちの綿毛|かぜまちのわたげ
朝露を集めよう|あさつゆをあつめよう
夜風に揺れる蕾|よかぜにゆれるつぼみ
ひっそり笑う苔|ひっそりわらうこけ
一枚の葉の地図|いちまいのはのちず
木漏れ日に座る|こもれびにすわる
春を包む封筒|はるをつつむふうとう
落ち葉に描く道|おちばにえがくみち
`).map(([text, reading], i) => ({ id: "g" + i, text, reading }));
const words = `arc ash bay bee bud cup dew dot elm fan fig fin fog fox gem hop hum ivy jar jet joy key kit lap leaf lid log map mist moon mud nest nut oak orb pad paw pen pet pin pond pool ray red rib rim rock root rose row rub run sap sea seed sky snap snow soap soft soil solo song spark spin star stem step sun surf swim tail tap tide tile tiny tip toad tree trip tune twig wave wax web wing wink wire wish wood yarn yawn zero zip amber angle apple arrow atlas aurora beacon birch bloom breeze bridge bright bronze bubble cactus candle canyon carbon cedar cherry cipher citrus cobalt comet copper coral cotton crater crystal current daisy dapple delta drift echo ember engine feather fern flicker fossil galaxy garden geyser ginger glacier glimmer globe golden gravity harbor hazel helium horizon island ivory jasmine jewel jigsaw kernel lantern launch lavender lemon lilac lotus lunar magnet marble meadow meteor midnight mirror mosaic motion nectar nebula needle nickel nickelodeon nickel-silver orbit orchid oxygen pebble pepper petal photon picnic planet plasma pollen prism pulse quartz quiver rabbit radar ripple river rocket rubber rustle saddle saffron saturn scarlet sea-shell shadow signal silver sketch solar spiral splash spring sprite sprout stamen static stream summit sunset switch symbol tangent thistle thunder timber token trail tunnel velvet violet voyage walnut warm-up willow window winter wonder yellow zephyr`;
export const dash = [
  ...new Set([
    ...words.split(/\s+/),
    "fold the map",
    "follow the echo",
    "spark, then glow",
    "ready, set, bloom!",
    "open the hatch",
    "catch a comet",
    "one more orbit",
    "turn the dial",
  ]),
].map((text) => ({ text, reading: text }));
export const modes = {
  cosmos: {
    name: "宇宙探究",
    en: "Cosmic Expedition",
    verb: "観測する",
    desc: "星をつないで、宇宙の秘密を採集。",
    tag: "発見",
    time: "約2分",
  },
  garden: {
    name: "ことばの庭",
    en: "Garden of Curiosity",
    verb: "育てる",
    desc: "打ったことばが、あなただけの花になる。",
    tag: "栽培",
    time: "約2分",
  },
  dash: {
    name: "60秒ダッシュ",
    en: "Typing Dash",
    verb: "駆けぬける",
    desc: "光のコースを、指先のリズムで疾走。",
    tag: "速度",
    time: "30–120秒",
  },
};

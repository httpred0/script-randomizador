"use strict";

/**
 * Chaves para `{ text, emoji: "chave" }` em posts.js → grapheme(s) Twemoji v14.
 * Pode usar também emoji direto nas strings; estes nomes ajudam a documentar a intenção.
 */
const EMOJI_CHAR = {
  // --- mãos / gestos ---
  handshake: "\u{1F91D}",
  heart_hands: "\u{1FAF6}",
  folded_hands: "\u{1F64F}",
  saluting: "\u{1FAE1}",
  thumbs_up: "\u{1F44D}",
  wave: "\u{1F44B}",
  call_me_hand: "\u{1F919}",
  writing_hand: "\u{270D}\u{FE0F}",
  raised_hands: "\u{1F64C}",
  muscle: "\u{1F4AA}",
  pinching_hand: "\u{1F90F}",
  pointing: "\u{1FAF5}",
  point_down: "\u{1F447}",
  index_pointing: "\u{261D}\u{FE0F}",
  palms_up: "\u{1F932}",

  // --- rostos / humor ---
  melting_face: "\u{1FAE0}",
  face_exhaling: "\u{1F62E}\u{200D}\u{1F4A8}",
  holding_back_tears: "\u{1F979}",
  diagonal_mouth: "\u{1FAE4}",
  dotted_line_face: "\u{1FAE5}",
  upside_down: "\u{1F643}",
  nerd: "\u{1F913}",
  thinking: "\u{1F914}",
  monocle: "\u{1F9D0}",
  star_struck: "\u{1F929}",
  exploding_head: "\u{1F92F}",
  yawning: "\u{1F971}",
  sleeping: "\u{1F634}",
  relieved: "\u{1F60C}",
  cold_face: "\u{1F976}",
  hot_face: "\u{1F975}",
  woozy: "\u{1F974}",
  party_face: "\u{1F973}",
  disguised_face: "\u{1F978}",
  shushing: "\u{1F92B}",
  zipper_mouth: "\u{1F910}",

  // --- coração / acolhimento ---
  green_heart: "\u{1F49A}",
  growing_heart: "\u{1F497}",
  two_hearts: "\u{1F495}",
  orange_heart: "\u{1F9E1}",
  purple_heart: "\u{1F49C}",
  bandage: "\u{1FA79}",
  dove: "\u{1F54A}\u{FE0F}",

  // --- ideia / mente ---
  brain: "\u{1F9E0}",
  light_bulb: "\u{1F4A1}",
  puzzle_piece: "\u{1F9E9}",
  magnet: "\u{1F9F2}",
  crystal_ball: "\u{1F52E}",
  compass: "\u{1F9ED}",
  abacus: "\u{1F9EE}",
  gear: "\u{2699}\u{FE0F}",
  dna: "\u{1F9EC}",

  // --- energia / rapidez ---
  lightning: "\u{26A1}",
  fire: "\u{1F525}",
  comet: "\u{2604}\u{FE0F}",
  sparkles: "\u{2728}",
  magic_wand: "\u{1FA84}",
  fireworks: "\u{1F386}",
  dizzy_star: "\u{1F4AB}",
  shooting_star: "\u{1F320}",

  // --- mundo / tech / chat ---
  globe: "\u{1F310}",
  satellite: "\u{1F6F0}\u{FE0F}",
  ringed_planet: "\u{1FA90}",
  robot: "\u{1F916}",
  mobile_phone: "\u{1F4F1}",
  speech_balloon: "\u{1F4AC}",
  thought_balloon: "\u{1F4AD}",
  inbox_tray: "\u{1F4E5}",
  outbox_tray: "\u{1F4E4}",
  e_mail: "\u{1F4E7}",
  package_box: "\u{1F4E6}",
  paperclip: "\u{1F4CE}",
  linked_paperclips: "\u{1F587}\u{FE0F}",

  // --- tarefas / organização ---
  check: "\u{2705}",
  ballot_box_check: "\u{2611}\u{FE0F}",
  clipboard: "\u{1F4CB}",
  memo: "\u{1F4DD}",
  receipt: "\u{1F9FE}",
  spiral_calendar: "\u{1F5D3}\u{FE0F}",
  calendar: "\u{1F4C5}",
  alarm_clock: "\u{23F0}",
  stopwatch: "\u{23F1}\u{FE0F}",
  hourglass: "\u{23F3}",
  pushpin: "\u{1F4CC}",
  round_pushpin: "\u{1F4CD}",
  bullseye: "\u{1F3AF}",
  bar_chart: "\u{1F4CA}",
  knot: "\u{1FAA2}",

  // --- casa / limpeza / objeto ---
  broom: "\u{1F9F9}",
  sponge: "\u{1F9FD}",
  soap: "\u{1F9FC}",
  shopping_cart: "\u{1F6D2}",
  bellhop_bell: "\u{1F6CE}\u{FE0F}",
  key: "\u{1F511}",
  locked: "\u{1F512}",
  label: "\u{1F3F7}\u{FE0F}",
  mirror_ball: "\u{1FAAE}",
  window: "\u{1FA9F}",
  rock: "\u{1FAA8}",
  wood: "\u{1FAB5}",
  ladder: "\u{1FA9C}",
  playground: "\u{1F6DD}",

  // --- natureza / respiro ---
  seedling: "\u{1F331}",
  potted_plant: "\u{1FAB4}",
  sunflower: "\u{1F33B}",
  leaf_flutter: "\u{1F343}",
  wind_face: "\u{1F32C}\u{FE0F}",
  crescent_moon: "\u{1F319}",
  cloud_lightning: "\u{26C8}\u{FE0F}",

  // --- bichos (raros mas Twemoji) ---
  hedgehog: "\u{1F994}",
  otter: "\u{1F9A6}",
  raccoon: "\u{1F99D}",
  sloth: "\u{1F9A5}",
  beetle: "\u{1FAB2}",
  worm: "\u{1FAB1}",
  jellyfish: "\u{1FABC}",
  duck: "\u{1F986}",
  deer: "\u{1F98C}",
  feather: "\u{1FAB6}",
  teddy_bear: "\u{1F9F8}",

  // --- comida / café (contexto “vida”) ---
  coffee: "\u{2615}",
  bubble_tea: "\u{1F9CB}",
  bento: "\u{1F371}",

  // --- prêmio / avião / força ---
  military_medal: "\u{1F396}\u{FE0F}",
  airplane: "\u{2708}\u{FE0F}",
  gem_stone: "\u{1F48E}",
  lungs: "\u{1FAC1}",
  thread: "\u{1F9F5}",
  infinity: "\u{267E}\u{FE0F}",
  electric_plug: "\u{1F50C}",
  battery: "\u{1F50B}",
  flashlight: "\u{1F526}",
  microscope: "\u{1F52C}",
  telescope: "\u{1F52D}",
  plunger: "\u{1FAA0}",
};

module.exports = { EMOJI_CHAR };

// What Lad stands on, for the sound of his steps and landings: grass, earth, stone, wood, metal, snow, or ice.
// A piece says so itself: def.underfoot = 'wood', or (part, p) => 'wood'. The pieces that came before this rule are listed here.
import { GROUNDS } from '../../audio/recorded.js';

const LIST = {
  wood: 'moving_platform elevator signal_platform start fence wooden_signpost vendor_stall changing_room mystery_box wooden_crate base_barrel village_noticeboard boat swing_rope ladder satchel_bench satchel_wood stable_stall fun_bowling_lane fun_bowling_pin card_table card_binder sticker_wall sticker_book party_host home_f_pine_bed home_f_stool home_f_dining_table home_f_bookcase home_f_base_lectern home_room rpg_loot_chest logic_pressure_plate logic_item_plate logic_lever mutator_dice ch_start_gate ch_goal_gate pz_crate vw_ledge land_log land_acorn land_cone',
  metal: 'spring_pad cannon updraft_fan conveyor spike_trap swing_hammer saw flame_jet lamp_post teleporter garage_bay boxgen_machine weather_machine sky_controller fun_arcade_hop_lane gravity_switch gravity_relay gravity_battery md_bumper_scorer md_upgrade_station mv_save_station mv_map_station enemy_turret ladmobile lassmobile',
  stone: 'vw_dungeon_wall pz_block pz_emitter pz_mirror pz_receiver',
  earth: 'home_plot kt_straight_dirt',
  grass: 'land_bush land_tree bush_hideout sport_field bt_zone bt_arena',
};
const KIND = new Map(Object.entries(LIST).flatMap(([kind, ids]) => ids.split(' ').map((id) => [id, kind])));
const WORDS = [[/sandstone/, 'stone'], [/snow(?!globe)/, 'snow'], [/sand|dirt|mud|soil|earth/, 'earth'], [/wood|plank|log(_|$)|crate(_|$)|dock|bridge|fence|^home_f_/, 'wood'], [/metal|steel|iron|pipe|grate(_|$)/, 'metal'], [/stone|brick|rock|marble|tile|glass|tarmac/, 'stone'], [/grass|meadow/, 'grass']]; // pieces nobody has listed

export function underfoot(p) {
  const c = p.groundCollider || p.body?.groundCollider, e = c?.owner; if (!c) return 'grass'; // the bare floor of a level is a lawn
  if ((c.flags || c.desc?.flags)?.ice) return 'ice';
  const def = e?.def || p.ctx?.registry?.getDef?.(e?.part?.type), own = typeof def?.underfoot === 'function' ? def.underfoot(e.part, p) : def?.underfoot; if (own) return own;
  const id = e?.part?.type || ''; if (KIND.has(id)) return KIND.get(id);
  if (def?.grassFaces) { const faces = e.part.props?.grass; return faces != null && !faces.includes?.('top') ? 'earth' : 'grass'; } // terrain: bare where the maker took the grass off
  for (const [word, kind] of WORDS) if (word.test(id)) return kind;
  return !e || def?.category === 'land' ? 'grass' : 'stone';
}

const SILENT = { ice: true }; // he glides on it
const name = (what, p) => { const g = underfoot(p); return SILENT[g] ? null : `${what}_${GROUNDS.includes(g) ? g : 'stone'}`; };
export const landing = (p) => (p.waterSurface != null ? null : name('land', p) || 'land_stone'); // in shallow water the splash is the landing (water/index.js)
// His feet touch the ground when his running legs say so (PlayerModel._footstep, which also makes the dust). That one plays the old landing thump for every
// ground, so its voice is taken away for the moment of the call and the right step is played here.
export function giveSteps(p) {
  const m = p.model, dust = m?._footstep; if (!dust) return;
  m._footstep = function (speed) {
    const ctx = m.ctx; m.ctx = { particles: ctx.particles }; try { dust.call(m, speed); } finally { m.ctx = ctx; }
    if (p.waterSurface != null) return; // the water has steps of its own (water/index.js)
    const step = name('step', p); if (step) p._audio(step, { volume: 0.55 + 0.45 * Math.min(1, Math.max(0, speed - 3.5) / 6), pitch: m.stepSide ? 1.03 : 0.97 });
  };
}

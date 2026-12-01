import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'

// Remote byte-for-byte proof for user-uploaded, owner-approved illustrations.
// This runs only on CI, never during local/offline reading-series preflight.
const base = 'https://phwakdpxxyncyslvnqht.supabase.co/storage/v1/object/public/story-images/seven-roads/season2_tier_a_v2/'
const assets = [
  { name: 'seven_roads_s4e8_temur_trembling_palm_03_APPROVED.webp', size: 389740, sha256: '41d29e6b1b1868fa0873f3faef5ce99af7665786e5903f2d22fbb55e36201094' },
  { name: 'seven_roads_s4e10_temur_shamol_stable_samira_03_APPROVED.webp', size: 332388, sha256: 'ec1b05ca6e41c7b0bc7de66cecb44fef7e02eaed480c17e8a7d69f7a2a5f5877' },
  { name: 'seven_roads_s4e10_three_gazes_two_letters_02_APPROVED.webp', size: 240168, sha256: 'c7fce1d3e54d0d32ee886c8bac0526e5566242f279f629490f8e07a2ccb004cc' },
  { name: 'seven_roads_s4e9_said_tells_nadir_stay_as_witness_02_APPROVED.webp', size: 200440, sha256: 'adf8f08d2e24f3e86137baf3e61684e8834a19d4f7887ee9f0d6e8a9daf1a10e' },
  { name: 'seven_roads_s4e6_scarred_man_guard_disguise_02_APPROVED.webp', size: 228042, sha256: 'd0707e808b2778f43ed02fbc3c320840afa0c23880386360ed254ebdfc559bf9' },
  { name: 'seven_roads_s4e4_undercover_guard_reads_nadir_note_03_APPROVED.webp', size: 227722, sha256: '11d55a0731e289662c68df711e69e76598f4a82b9e55f57acd5250dd05cd325c' },
  { name: 'seven_roads_s4e4_messenger_warns_danyar_ordan_gate_04_APPROVED.webp', size: 303514, sha256: '4251892ce76ba4741ca568dc8535bf6af218d53492b1c52d3fe6f847e92517c8' },
  { name: 'seven_roads_s3e4_old_passage_map_recollection_01_APPROVED.webp', size: 309568, sha256: '3382fd3b75f81ef44557400dc3099df4057281fbc259daa2148e3a30dfd36079' },
  { name: 'seven_roads_s3e5_samira_bulut_old_yard_reunion_01_APPROVED.webp', size: 302450, sha256: '84ccf7e58b48acff2495453846578a6a0bcfe47efb369836a885ad815dfd76c6' },
  { name: 'seven_roads_s3e5_temur_shows_bandit_sign_drawing_02_APPROVED.webp', size: 234486, sha256: 'baafd722816ee46782929561017f516704ba750c8df053f80e1aece6531497f2' },
  { name: 'seven_roads_s3e7_captain_stops_writing_01_APPROVED.webp', size: 239958, sha256: '22e92a47aad3f49f3bc1c7c27d5814bcafdf7f6872b36bf6b1fb22a723c42d65' },
  { name: 'seven_roads_s4e2_ordan_east_gate_arrival_05_APPROVED.webp', size: 321738, sha256: '64f48cacfc600d50d2f8975c8b4c1af32242eb615b0c22a84239d6d4e33fdb0a' },
  { name: 'seven_roads_s2e2_east_gate_messenger_02_APPROVED.webp', size: 373000, sha256: '8390f8fc896a2f13aa958ab7026e0ad8e510083ba4e9ee2d04e26d4e522fbb0f' },
  { name: 'seven_roads_s2e4_rescued_rider_reports_to_leader_03_APPROVED.webp', size: 254000, sha256: '529fe3f272541c509abd2d87da4a8043c403c6ba37b3d0839ef17d6f82fc1d83' },
  { name: 'seven_roads_s2e4_ordan_informant_bay_horse_arrival_04_APPROVED.webp', size: 297104, sha256: '87bb3a5e0f303770913e2e55e741708388b9c2e50fb85cac4a682014f3d81e5c' },
  { name: 'seven_roads_s3e9_bulut_blocks_shamol_feeder_01_APPROVED.webp', size: 297866, sha256: 'f3122c3122cc4b57eee23e3f032a28bd8dc06c4536bfb515e2f323e485ea9e34' },
  { name: 'seven_roads_s3e9_gate_sketch_matches_two_towers_02_APPROVED.webp', size: 390878, sha256: '19fec07e85c9a31b11fc09dfc78b13d3e246fb27f358e7bf24305d61b8127f8e' },
  { name: 'seven_roads_s4e1_captain_two_clue_sketches_02_APPROVED.webp', size: 265750, sha256: '958575dc75613d497aa9101a87d4a7b520f38f77d7017da4b3ef886db9929fe1' },
  { name: 'seven_roads_s4e2_nadir_waits_at_caravan_stables_04_APPROVED.webp', size: 262642, sha256: '082c5bce29d694652d291dc976324539b27453ebe028b8b26d05ee3ffadedb3f' },
  {
    name: 'seven_roads_s4e8_rustam_unstamped_guard_badge_02_APPROVED.webp',
    size: 211566,
    sha256: '514c8ad918280f0c3f174a1502a4b4e644ed123350ff9e4ca7ea02de17989fc9',
  },
  {
    name: 'seven_roads_s4e8_wall_two_fronts_reverse_view_01_APPROVED.webp',
    size: 611862,
    sha256: 'f09303958074b3c40e656bdf6b267b469633696a27a33c1b7192b477e488ea57',
  },
  {
    name: 'seven_roads_s2_story7_farid_danyar_prison_window_01_APPROVED.webp',
    size: 356286,
    sha256: 'b99316fbbd6d711ccf34c12e3f040bca0bc3ec2fae09b85da0242608c3f360d3',
  },
  {
    name: 'seven_roads_s2_story7_said_suspicious_road_notice_01_APPROVED.webp',
    size: 350378,
    sha256: 'be8fc1eb2651e2555c5c2c5a802b707703781f4b4fb0e8182bbb02a72edfda70',
  },
  {
    name: 'seven_roads_s4e6_north_stone_ridge_riders_01_APPROVED.webp',
    size: 476610,
    sha256: '685129bc2ea5c18f575d8ef6e9253ae4c2e706b58a07d4cf67ade9e587cc9816',
  },
  {
    name: 'seven_roads_s4e5_said_stone_ridge_map_02_APPROVED.webp',
    size: 407158,
    sha256: '695169ea30439c45bb18745bc562c685359f583d27c28a76683ccf9a88b5ff10',
  },
  { name: 'seven_roads_s4e5_nadir_scar_clue_briefing_01_APPROVED.webp', size: 454554,
    sha256: '733a1d9003653b0d97072a50948721d3334dff215a25f16083dd529c53af4ed7' },
  { name: 'seven_roads_s4e4_nadir_flask_left_rear_hook_02_APPROVED.webp', size: 369590,
    sha256: '6a853a94b7600fa6750a34fbeb0f081c197169bab34401cb2308f3a882ffdc7b' },
  {
    name: 'seven_roads_s4e4_nadir_wooden_tokens_01_APPROVED.webp',
    size: 346950,
    sha256: '7ded6261bbb78d8dc94de6d922f238057a7cc54ea01e5f0fe37cc027fc3c45e6',
  },
  {
    name: 'seven_roads_s4e3_prison_wagon_road_fork_01_APPROVED.webp',
    size: 361280,
    sha256: 'f00477166ae90ae020dfc108756a833f7db1b034c9fecb92612a9a56d3decab7',
  },
  {
    name: 'seven_roads_s4e1_dawn_departure_to_ordan_01_APPROVED.webp',
    size: 326202,
    sha256: '998a4ad57d178ef87439f253a0fb2ee005d54109b681ae9c7023738ad2090107',
  },
  {
    name: 'seven_roads_s3e11_bulut_apple_evening_02_APPROVED_v3.webp',
    size: 267928,
    sha256: '1b982536b64a0289b3ee2cbb6a5ee553aad864a3eac2ae3744366f819435937b',
  },
  {
    name: 'seven_roads_s3e11_senior_guard_sketches_arrival_01_APPROVED.webp',
    size: 216852,
    sha256: '1da88ca11053d3847e697a8863b83a1abdfcbcb6af3afbc9dbeb8f94a72c86a7',
  },
  {
    name: 'seven_roads_s3e10_young_guard_water_trough_02_APPROVED.webp',
    size: 243188,
    sha256: 'c9dfc2162dd0c17d3b5d893d632b1da30c26ecbabe0f825b656727752a5437bf',
  },
  {
    name: 'seven_roads_s3e10_memorize_route_gate_01_APPROVED_v2.webp',
    size: 290850,
    sha256: 'e63df78fe3da90648d688cd052443ace83248f1a9582cc2896b3b9bb5aadea09',
  },
  {
    name: 'seven_roads_s3e6_nadir_runs_between_wagons_01_APPROVED.webp',
    size: 267232,
    sha256: '4fb68e473f6a11573278142fad86c908e6d427b873b9952dbda839a94e96bf14',
  },
  {
    name: 'seven_roads_s3e3_temur_caravan_courtyard_02_APPROVED.webp',
    size: 299718,
    sha256: 'ba66f3835ed7acea64dfcf3da17985f131a93d813310e5d9930d284bd1701c14',
  },
  {
    name: 'seven_roads_s3e3_morning_alarm_window_01_APPROVED.webp',
    size: 249700,
    sha256: '60ce0110b06f70885e7ab8c2e0e3e744ecea4a19b0517c8d955a593b94a91271',
  },
  {
    name: 'seven_roads_s2e4_western_road_map_02_APPROVED.webp',
    size: 192494,
    sha256: 'fc44e2f2d002bf08db2d063ed804c3135392fef3e9e702e4ea7514f15131dcc7',
  },
  {
    name: 'seven_roads_s2e4_missing_kamran_oak_01_APPROVED.webp',
    size: 283010,
    sha256: '07e04b97bb508e2cfef5e50bb2b0d5f876a48cbbb7ea14e3bf9d9fee5007f462',
  },
  {
    name: 'seven_roads_s2e2_missing_dark_horse_01_APPROVED.webp',
    size: 319176,
    sha256: '9d9ebef90cf3f39ed802aa0ce6e7bb57a0b3472c003c5f071dbd4b6b91cc685e',
  },
  {
    name: 'seven_roads_s2e1_danyar_old_belt_dialogue_01_APPROVED.webp',
    size: 310478,
    sha256: 'ba0584477aff699603f93ad4290a35736cb60121a5ee0fdcdef8266bad270912',
  },
  {
    name: 'seven_roads_s2e1_startled_birds_02_APPROVED.webp',
    size: 328322,
    sha256: '758067051d45229dac9fb503d3c0f8143a85c7fc04e1af97d856d12ca0cae27e',
  },
  {
    name: 'seven_roads_s2e3_farid_gate_arrest_01_APPROVED.webp',
    size: 532314,
    sha256: '00f1c705bbd1c446c354a00852039b57a867ff7166839dc88da5170e03c9a8b1',
  },
  {
    name: 'seven_roads_s2e3_driver_danyar_after_attack_02_APPROVED.webp',
    size: 303376,
    sha256: '853e88ca1394cc61c7b8857145ad12adf22e70b12d02eadfd211a1f85d077849',
  },
  {
    name: 'seven_roads_s2e3_farid_capital_trial_glance_03_APPROVED.webp',
    size: 286370,
    sha256: 'b9c8f1ea0b446c4ac3daaa7c4bbea3ff14995256048b173ffc4d8741fb1d16dd',
  },
  {
    name: 'seven_roads_s4e2_blue_triangle_merchants_02_APPROVED.webp',
    size: 333144,
    sha256: 'ecd4faa7dfb4921e240289dd3d90c50fd8e649c513b3b5bdba9e8868aaace262',
  },
  {
    name: 'seven_roads_s4e2_farid_rider_belts_glance_03_APPROVED.webp',
    size: 285206,
    sha256: 'c2bd15783a78bd8ad1c9203c590a3ed6a3fb08b64b889000310e2c733f689b69',
  },
  {
    // Do not point to the superseded non-v2 horse artwork.
    name: 'seven_roads_s4e2_bay_horse_roadside_escape_01_APPROVED_v2.webp',
    size: 566016,
    sha256: '4a7aa0f82c50c9e5160cc38f29c1ab8660d54bc8debcc00b3504aec89df797c0',
  },
]

const queue = JSON.parse(fs.readFileSync('docs/qissa/illustrations/series30/ART_QUEUE_2026-11-14.json', 'utf8'))
const revision = queue.visual_replacement_2026_11_25
const active = revision.assets.filter(a => a.disposition === 'draft_runtime_replacement')
assert.equal(active.length, 5)
assert.equal(revision.assets.length, 5)
const batch2 = queue.visual_replacement_2026_11_30.assets
assert.equal(batch2.length, 6)
const nextSeries30 = batch2.filter(a => a.scope === 'series30')
const legacy = batch2.filter(a => a.scope === 'legacy_tier_a')
assert.equal(nextSeries30.length, 5)
assert.equal(legacy.length, 1)
assert.equal(legacy[0].slot_id, 'S2-ST3-TIERA-NICHE')
const batch3 = queue.visual_replacement_2026_12_01.assets
assert.equal(batch3.length, 5)
assert.equal(batch3.filter(a => a.scope === 'series30').length, 5)
const replacements = new Map([...active, ...nextSeries30, ...batch3].map(a => [a.previous_public_url.slice(base.length), a]))
assert.equal(replacements.size, 15)
assert.equal(assets.filter(a => replacements.has(a.name)).length, 15)
const runtimeAssets = assets.map(a => {
  const replacement = replacements.get(a.name)
  return replacement ? { name: replacement.public_url.slice(base.length), size: replacement.webp_bytes, sha256: replacement.webp_sha256 } : a
})
assert.equal(runtimeAssets.length, 48)
assert.equal(new Set(runtimeAssets.map(a => a.name)).size, 48)
const verifiedAssets = [...runtimeAssets, ...legacy.map(a => ({ name: a.public_url.slice(base.length), size: a.webp_bytes, sha256: a.webp_sha256 }))]
assert.equal(verifiedAssets.length, 49)
assert.equal(new Set(verifiedAssets.map(a => a.name)).size, 49)
for (const asset of verifiedAssets) {
  const response = await fetch(base + asset.name, {
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  })
  assert.ok(response.ok, `Public scene image HTTP ${response.status}: ${asset.name}`)
  assert.ok(
    (response.headers.get('content-type') ?? '').includes('image/webp'),
    `Wrong content-type for ${asset.name}`,
  )
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', asset.name)
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', asset.name)
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  assert.equal(bytes.length, asset.size, `Wrong WebP byte count: ${asset.name}`)
  assert.equal(sha256, asset.sha256, `Remote WebP differs from approved master derivative: ${asset.name}`)
  console.log(`[series30-art-remote] OK ${asset.name} (${bytes.length} bytes, SHA256=${sha256})`)
}
console.log('[series30-art-remote] PASS 48/48 series30 runtime assets (15 updated) + 1 legacy niche: remote GET, MIME, signature, byte lengths and SHA256')

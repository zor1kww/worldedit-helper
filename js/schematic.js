// Чтение .schem (Sponge v1-v3) и .schematic (MCEdit). Блоки переводятся по BLOCK_MAPPING (block_mapping.js).
let schem=null;
function readNBT(u8){const d=new DataView(u8.buffer),td=new TextDecoder();let p=0;
 const num=(n,f)=>{const v=d[f](p);p+=n;return v},str=()=>{const n=num(2,'getUint16');return td.decode(u8.subarray(p,p+=n))};
 const val=t=>{
  if(t===1)return num(1,'getInt8');if(t===2)return num(2,'getInt16');if(t===3)return num(4,'getInt32');
  if(t===4){p+=8;return 0}if(t===5)return num(4,'getFloat32');if(t===6)return num(8,'getFloat64');
  if(t===7){const n=num(4,'getInt32');return u8.subarray(p,p+=n)}if(t===8)return str();
  if(t===9){const e=num(1,'getUint8'),n=num(4,'getInt32'),a=[];for(let i=0;i<n;i++)a.push(val(e));return a}
  if(t===10){const o={};for(let k;(k=num(1,'getUint8'));){const name=str();o[name]=val(k)}return o}
  if(t===11){const n=num(4,'getInt32');p+=n*4;return null}
  if(t===12){const n=num(4,'getInt32');return u8.subarray(p,p+=n*8)}
  throw new Error('NBT')};
 const t=num(1,'getUint8');str();return val(t)}
async function gunzip(buf){const u=new Uint8Array(buf);if(u[0]!==31||u[1]!==139)return u;
 return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}

// старые числовые id (.schematic)
const COLORS16='white orange magenta light_blue yellow lime pink gray light_gray cyan purple blue brown green red black'.split(' ');
const WOODS='oak spruce birch jungle acacia dark_oak'.split(' ');
const OLD={1:'stone',2:'grass_block',3:'dirt',4:'cobblestone',7:'bedrock',8:'water',9:'water',10:'lava',11:'lava',12:'sand',13:'gravel',14:'gold_ore',15:'iron_ore',16:'coal_ore',20:'glass',24:'sandstone',41:'gold_block',42:'iron_block',45:'bricks',47:'bookshelf',48:'mossy_cobblestone',49:'obsidian',50:'torch',57:'diamond_block',80:'snow_block',82:'clay',89:'glowstone',98:'stone_bricks',102:'glass_pane',112:'nether_bricks',133:'emerald_block',155:'quartz_block',172:'terracotta',173:'coal_block'};
const OLD_STAIRS={53:'oak',67:'cobblestone',108:'brick',109:'stone_brick',114:'nether_brick',128:'sandstone',134:'spruce',135:'birch',136:'jungle',156:'quartz',163:'acacia',164:'dark_oak',180:'red_sandstone'};
function oldName(id,v){
 if(id===0)return'air';
 if(id===1&&v)return['stone','granite','polished_granite','diorite','polished_diorite','andesite','polished_andesite'][v]||'stone';
 if(id===3&&v)return v===2?'podzol':'coarse_dirt';if(id===12&&v===1)return'red_sand';
 if(id===24&&v)return(v===1?'chiseled':'smooth')+'_sandstone';if(id===179&&v)return(v===1?'chiseled':'smooth')+'_red_sandstone';
 if(id===98&&v)return['','mossy_','cracked_','chiseled_'][v]+'stone_bricks';if(id===168&&v)return v===1?'prismarine_bricks':'dark_prismarine';
 if(id>=219&&id<=234)return COLORS16[id-219]+'_shulker_box';if(id>=235&&id<=250)return COLORS16[id-235]+'_glazed_terracotta';
 const REST={19:'sponge',22:'lapis_block',23:'dispenser',25:'note_block',29:'sticky_piston',30:'cobweb',33:'piston',34:'air',36:'air',46:'tnt',51:'air',52:'spawner',60:'farmland',66:'air',78:'air',84:'jukebox',90:'air',93:'air',94:'air',97:'infested_stone',104:'air',105:'air',110:'mycelium',111:'air',118:'cauldron',119:'air',122:'dragon_egg',127:'air',132:'air',137:'air',28:'air',74:'redstone_ore',138:'beacon',141:'air',142:'air',149:'air',150:'air',151:'daylight_table',153:'nether_quartz_ore',157:'air',158:'dropper',165:'slime_block',176:'air',178:'daylight_table',199:'air',200:'air',202:'purpur_pillar',204:'purpur_block',207:'air',208:'grass_path',209:'air',210:'air',211:'air',212:'ice',218:'observer',253:'air',254:'air',255:'air'};
 if(REST[id])return REST[id];
 const DIR4=['south','west','north','east'],CH={2:'north',3:'south',4:'west',5:'east'};
 const GATES={107:'oak',183:'spruce',184:'birch',185:'jungle',186:'dark_oak',187:'acacia'};
 if(GATES[id])return GATES[id]+'_fence_gate[facing='+DIR4[v&3]+',open='+!!(v&4)+']';
 if(id===26)return v&8?'air':'red_bed[facing='+DIR4[v&3]+',part=foot]';
 if(id===130||id===146)return(id===130?'ender_chest':'trapped_chest')+'[facing='+(CH[v]||'north')+']';
 if(id===86||id===91)return(id===86?'carved_pumpkin':'jack_o_lantern')+'[facing='+DIR4[v&3]+']';
 if(id===155&&v>=2)return'quartz_pillar[axis='+({2:'y',3:'x',4:'z'}[v]||'y')+']';
 if(id===170)return'hay_block[axis='+(['y','x','z'][v>>2]||'y')+']';
 if(id===181||id===182)return'red_sandstone_slab[type='+(id===181?'double':v&8?'top':'bottom')+']';
 if(id===50)return v>=1&&v<=4?'wall_torch[facing='+['east','west','south','north'][v-1]+']':'torch';
 if(id===65)return'ladder[facing='+({2:'north',3:'south',4:'west',5:'east'}[v]||'north')+']';
 if(id===96||id===167)return(id===96?'oak':'iron')+'_trapdoor[facing='+['north','south','west','east'][v&3]+',open='+!!(v&4)+',half='+(v&8?'top':'bottom')+']';
 if(OLD_STAIRS[id])return OLD_STAIRS[id]+'_stairs[facing='+['east','west','south','north'][v&3]+',half='+(v&4?'top':'bottom')+']';
 if(id===5||id===125)return WOODS[v&7]+'_planks';
 if(id===17||id===162)return WOODS[(v&3)+(id===162?4:0)]+'_log[axis='+(['y','x','z','y'][v>>2])+']';
 if(id===54||id===61||id===62)return(id===54?'chest':'furnace')+'[facing='+({2:'north',3:'south',4:'west',5:'east'})[v]+']';
 if(id===18||id===161)return WOODS[(v&3)+(id===161?4:0)]+'_leaves';
 if(id===35)return COLORS16[v]+'_wool';if(id===95)return COLORS16[v]+'_stained_glass';
 if(id===159)return COLORS16[v]+'_terracotta';if(id===251)return COLORS16[v]+'_concrete';
 if(id===126)return WOODS[v&7]+'_slab[type='+(v&8?'top':'bottom')+']';
 if(id===43||id===44)return(['smooth_stone','sandstone','oak','cobblestone','brick','stone_brick','nether_brick','quartz'][v&7])+'_slab[type='+(id===43?'double':v&8?'top':'bottom')+']';
 if([6,31,32,37,38,39,40,55,59,63,68,69,70,72,75,76,77,143,147,148,166,175,217].includes(id))return'air'; // барьер, растения, таблички, кнопки
 if(id===160)return COLORS16[v]+'_stained_glass_pane';if(id===171)return COLORS16[v]+'_carpet';if(id===252)return COLORS16[v]+'_concrete_powder';
 const MORE={96:'oak_trapdoor',99:'brown_mushroom_block',100:'red_mushroom_block',139:'cobblestone_wall',188:'spruce_fence',189:'birch_fence',190:'jungle_fence',191:'dark_oak_fence',192:'acacia_fence',85:'oak_fence',213:'magma_block',214:'nether_wart_block',215:'red_nether_bricks',216:'bone_block',168:'prismarine',169:'sea_lantern',170:'hay_block',174:'packed_ice',79:'ice',87:'netherrack',88:'soul_sand',121:'end_stone',201:'purpur_block',206:'end_stone_bricks'};
 const DOORS={64:'oak',71:'iron',193:'spruce',194:'birch',195:'jungle',196:'acacia',197:'dark_oak'};
 if(DOORS[id])return v&8?'air':DOORS[id]+'_door[facing='+['east','south','west','north'][v&3]+',half=lower]'; // дверь — одна нода в нижнем блоке
 Object.assign(MORE,{21:'lapis_ore',26:v&8?'bed':'air',27:'air',54:'chest',56:'diamond_ore',58:'crafting_table',61:'furnace',62:'furnace',65:'ladder',73:'redstone_ore',81:'cactus',83:'sugar_cane',92:'cake',101:'iron_bars',103:'melon',106:'vine',113:'nether_brick_fence',115:'air',116:'enchanting_table',117:'brewing_stand',120:'end_portal_frame',123:'redstone_lamp',124:'redstone_lamp',129:'emerald_ore',130:'ender_chest',131:'air',140:'flower_pot',144:'skull',145:'anvil',152:'redstone_block',154:'hopper',167:'iron_trapdoor',177:'banner',179:'red_sandstone',198:'end_rod',203:'purpur_stairs',205:'purpur_block'});
 return OLD[id]||MORE[id]||'unknown_'+id}

// ---- Замены для блоков, которых нет в BLOCK_MAPPING (чтобы они не становились камнем) ----
const STAIRABLE=new Set("amethyst_geode_amethyst amethyst_geode_amethyst_block amethyst_geode_amethyst_brick amethyst_geode_basalt amethyst_geode_basalt_block amethyst_geode_basalt_brick amethyst_geode_calcite amethyst_geode_calcite_block amethyst_geode_calcite_brick amethyst_geode_smoother_basalt autumn_acacia_bush_leaves autumn_acacia_leaves autumn_apple_leaves autumn_birch_leaves autumn_dirt_with_grass beach_biome_palm_leaves beach_biome_palm_tree bees_honeycomb_block charoite_block concrete_concrete concrete_concrete_black concrete_concrete_blue concrete_concrete_brown concrete_concrete_cyan concrete_concrete_dark_green concrete_concrete_dark_grey concrete_concrete_green concrete_concrete_grey concrete_concrete_magenta concrete_concrete_orange concrete_concrete_pink concrete_concrete_red concrete_concrete_violet concrete_concrete_white concrete_concrete_yellow default_acacia_bush_leaves default_acacia_leaves default_acacia_tree default_acacia_wood default_birch_leaves default_birch_tree default_birch_wood default_blueberry_bush_leaves default_brick default_brick_color default_brick_dark default_brick_light default_brick_snow default_bush_leaves default_clay default_coalblock default_cobble default_diamondblock default_dirt default_dirt_with_dry_grass default_dirt_with_grass default_dirt_with_snow default_emeraldblock default_extended_copperblock default_glowstone default_goldblock default_gravel default_hardened_clay default_ice default_jungleleaves default_jungletree default_junglewood default_leaves default_mandarin_bush_leaves default_mossycobble default_obsidian default_packedice default_pine_bush_needles default_pine_needles default_pine_tree default_pine_wood default_quartz_block default_quartz_chiseled default_quartz_ore default_quartz_pillar default_redsand default_redsandstone default_redsandstonecarved default_redsandstonesmooth default_rubyblock default_sand default_sandstone default_sandstonecarved default_sandstonesmooth default_snowblock default_steelblock default_stone default_stonebrick default_stonebrickcarved default_stonebrickcracked default_stonebrickmossy default_tree default_wood farming_straw hardened_clay_black hardened_clay_blue hardened_clay_brown hardened_clay_carved_black hardened_clay_carved_blue hardened_clay_carved_brown hardened_clay_carved_cyan hardened_clay_carved_dark_green hardened_clay_carved_dark_grey hardened_clay_carved_green hardened_clay_carved_grey hardened_clay_carved_magenta hardened_clay_carved_orange hardened_clay_carved_pink hardened_clay_carved_red hardened_clay_carved_violet hardened_clay_carved_white hardened_clay_carved_yellow hardened_clay_cracked_black hardened_clay_cracked_blue hardened_clay_cracked_brown hardened_clay_cracked_cyan hardened_clay_cracked_dark_green hardened_clay_cracked_dark_grey hardened_clay_cracked_green hardened_clay_cracked_grey hardened_clay_cracked_magenta hardened_clay_cracked_orange hardened_clay_cracked_pink hardened_clay_cracked_red hardened_clay_cracked_violet hardened_clay_cracked_white hardened_clay_cracked_yellow hardened_clay_cyan hardened_clay_dark_green hardened_clay_dark_grey hardened_clay_green hardened_clay_grey hardened_clay_magenta hardened_clay_orange hardened_clay_pink hardened_clay_red hardened_clay_terracotta_black hardened_clay_terracotta_blue hardened_clay_terracotta_brown hardened_clay_terracotta_cyan hardened_clay_terracotta_dark_green hardened_clay_terracotta_dark_grey hardened_clay_terracotta_green hardened_clay_terracotta_grey hardened_clay_terracotta_magenta hardened_clay_terracotta_orange hardened_clay_terracotta_pink hardened_clay_terracotta_red hardened_clay_terracotta_violet hardened_clay_terracotta_white hardened_clay_terracotta_yellow hardened_clay_violet hardened_clay_white hardened_clay_yellow mobs_animals_cheeseblock mushroom_caves_dirt mushroom_caves_dirt_with_grass mushroom_caves_glowing_mushroom_cap mushroom_caves_glowing_mushroom_skirt mushroom_caves_glowing_mushroom_stem mushroom_caves_stone mushroom_forest_cap_brown mushroom_forest_cap_red mushroom_forest_dirt_with_mushroom_grass mushroom_forest_mycelium_dirt mushroom_forest_mycelium_dirt_with_grass mushroom_forest_skirt_red mushroom_forest_stem_brown mushroom_forest_stem_red ocean_coral_blue_heliopora_block ocean_coral_blue_tubular_block ocean_coral_pink_acropora_block ocean_coral_red_rubrum_block ocean_coral_yellow_fiery_block pink_biome_cherry_blossom_leaves pink_biome_cherry_blossom_tree pink_biome_cherry_blossom_wood pink_biome_dirt_with_pink_grass pink_biome_pink_bush_leaves quartz_quartz_block_black quartz_quartz_block_blue quartz_quartz_block_green quartz_quartz_block_grey quartz_quartz_block_pink quartz_quartz_block_violet quartz_quartz_block_yellow quartz_quartz_brick quartz_quartz_brick_black quartz_quartz_brick_blue quartz_quartz_brick_green quartz_quartz_brick_grey quartz_quartz_brick_pink quartz_quartz_brick_violet quartz_quartz_brick_yellow quartz_quartz_chiseled_black quartz_quartz_chiseled_blue quartz_quartz_chiseled_green quartz_quartz_chiseled_grey quartz_quartz_chiseled_pink quartz_quartz_chiseled_violet quartz_quartz_chiseled_yellow quartz_quartz_pillar_black quartz_quartz_pillar_blue quartz_quartz_pillar_green quartz_quartz_pillar_grey quartz_quartz_pillar_pink quartz_quartz_pillar_violet quartz_quartz_pillar_yellow ruby_mods_ruby_ore sapphire_sapphire_block sapphire_stone_with_sapphire stained_glass_arch stained_glass_grid stained_glass_honeycomb stained_glass_lattice stained_glass_spiral stained_glass_sunburst stripped_wood_acacia stripped_wood_apple stripped_wood_birch stripped_wood_cherry_blossom stripped_wood_junglewood stripped_wood_pine swamp_biome_dirt_with_swamp_grass water_plants_bamboo_wood wool_black wool_blue wool_brown wool_cyan wool_dark_green wool_dark_grey wool_green wool_grey wool_magenta wool_orange wool_pink wool_red wool_violet wool_white wool_yellow".split(' ')); // ноды, у которых есть ступени и плиты (по дампу)
const DYE={white:'white',orange:'orange',magenta:'magenta',light_blue:'cyan',yellow:'yellow',lime:'green',pink:'pink',gray:'dark_grey',light_gray:'grey',cyan:'cyan',purple:'violet',blue:'blue',brown:'brown',green:'dark_green',red:'red',black:'black'};
const WOOD={dark_oak:['default:junglewood','default:jungletree','stripped_wood:junglewood'],pale_oak:['default:birch_wood','default:birch_tree','stripped_wood:birch'],oak:['default:wood','default:tree','stripped_wood:apple'],spruce:['default:pine_wood','default:pine_tree','stripped_wood:pine'],birch:['default:birch_wood','default:birch_tree','stripped_wood:birch'],jungle:['default:junglewood','default:jungletree','stripped_wood:junglewood'],acacia:['default:acacia_wood','default:acacia_tree','stripped_wood:acacia'],mangrove:['default:acacia_wood','default:acacia_tree','stripped_wood:acacia'],cherry:['pink_biome:cherry_blossom_wood','pink_biome:cherry_blossom_tree','stripped_wood:cherry_blossom'],crimson:['hardened_clay:red','hardened_clay:red','hardened_clay:red'],warped:['hardened_clay:cyan','hardened_clay:cyan','hardened_clay:cyan'],bamboo:['water_plants:bamboo_wood','water_plants:bamboo_wood','water_plants:bamboo_wood']};
// мелочь, которую лучше не ставить совсем
const SKIP=/(^barrier$|_sapling|_button|_pressure_plate|_sign|_candle|^candle|_coral$|_coral_fan|_coral_wall_fan|rail$|redstone_wire|repeater|comparator|tripwire|lever|^fire$|soul_fire|portal|^string$|flower|tulip|orchid|allium|bluet|daisy|dandelion|poppy|cornflower|lily|lilac|peony|rose_bush|^fern|large_fern|tall_grass|short_grass|^grass$|seagrass|^kelp|dead_bush|_roots$|_fungus$|vines_plant|^wheat$|carrots|potatoes|beetroots|_stem$(?<!mushroom_stem)|moving_piston|piston_head|^light$|structure_void|command_block|jigsaw|^air$|sculk_vein|glow_lichen|pointed_dripstone|amethyst_(cluster|bud)|_head$|_skull$)/;
const RULES=[ // порядок важен: первое совпадение выигрывает
 [/deepslate_(coal|iron|gold|diamond|emerald)_ore/,m=>'default:stone_with_'+m[1]],
 [/(deepslate_(brick|tile)|cracked_deepslate|chiseled_deepslate)/,'amethyst_geode:basalt_brick'],[/polished_deepslate/,'amethyst_geode:smoother_basalt'],[/deepslate/,'amethyst_geode:basalt'],
 [/(polished|smooth)_basalt/,'amethyst_geode:smoother_basalt'],[/basalt/,'amethyst_geode:basalt'],
 [/blackstone_brick|polished_blackstone/,'concrete:cement_black'],[/blackstone/,'concrete:concrete_black'],
 [/polished_diorite/,'amethyst_geode:calcite_block'],[/diorite|calcite/,'amethyst_geode:calcite'],[/granite/,'default:hardened_clay'],
 [/andesite|tuff/,'concrete:cement_grey'],[/dripstone/,'hardened_clay:brown'],
 [/oxidized.*copper/,'hardened_clay:cyan'],[/weathered.*copper/,'hardened_clay:dark_green'],[/exposed.*copper/,'hardened_clay:orange'],[/copper_ore/,'default_extended:stone_with_copper'],[/copper/,'default_extended:copperblock'],
 [/dark_prismarine/,'hardened_clay:dark_green'],[/prismarine/,'hardened_clay:cyan'],[/purpur/,'wool:violet'],[/end_stone/,'default:sandstone'],
 [/emerald_ore/,'default:stone_with_emerald'],[/lapis_ore/,'default:stone_with_bluestone'],[/redstone_ore/,'default:stone_with_bluestone'],
 [/resin/,'hardened_clay:orange'],[/blue_ice/,'default:packedice'],[/magma/,'hardened_clay:red'],[/bone_block/,'default:quartz_block'],[/dried_kelp/,'wool:dark_green'],[/ancient_debris|netherite/,'concrete:concrete_brown'],
 [/lodestone/,'default:stonebrickcarved'],[/^target$/,'wool:white'],[/raw_iron/,'default:steelblock'],[/raw_gold/,'default:goldblock'],[/chiseled_bookshelf/,'shelf:bookshelf'],[/scaffolding/,'default:wood'],
 [/quartz/,'default:quartz_block'],[/red_sandstone/,'default:redsandstone'],[/sandstone/,'default:sandstone'],
 [/nether_brick|red_nether/,'default:brick_dark'],[/nether_quartz_ore/,'default:quartz_ore'],[/netherrack|nylium|nether_wart_block|shroomlight_red/,'hardened_clay:red'],[/nether_gold_ore/,'default:stone_with_gold'],
 [/soul_(sand|soil)/,'hardened_clay:brown'],[/mud_brick/,'default:brick_light'],[/mud|podzol|rooted_dirt|coarse_dirt|farmland/,'default:dirt'],[/mycelium/,'mushroom_forest:mycelium_dirt_with_grass'],[/dirt_path|grass_path/,'paths:gravel_path'],
 [/red_sand$/,'default:redsand'],[/(chiseled|cut)_red_sandstone/,'default:redsandstonecarved'],[/smooth_red_sandstone/,'default:redsandstonesmooth'],[/(chiseled|cut)_sandstone/,'default:sandstonecarved'],[/smooth_sandstone/,'default:sandstonesmooth'],
 [/mossy_stone_brick/,'default:stonebrickmossy'],[/cracked_stone_brick/,'default:stonebrickcracked'],[/chiseled_stone_brick/,'default:stonebrickcarved'],[/infested|stone_brick/,'default:stonebrick'],
 [/smooth_quartz|chiseled_quartz|quartz_brick/,'default:quartz_block'],[/amethyst/,'amethyst_geode:amethyst_block'],[/moss_(block|carpet)|^moss$|azalea/,'default_extended:moss_block'],
 [/brown_mushroom/,'mushroom_forest:cap_brown'],[/red_mushroom/,'mushroom_forest:cap_red'],[/mushroom_stem/,'mushroom_forest:stem_brown'],
 [/tube_coral/,'ocean:coral_blue_tubular_block'],[/brain_coral/,'ocean:coral_pink_acropora_block'],[/fire_coral/,'ocean:coral_red_rubrum_block'],[/horn_coral/,'ocean:coral_yellow_fiery_block'],[/bubble_coral/,'wool:violet'],
 [/shroomlight|froglight|sea_lantern/,'default:glowstone'],[/lantern/,'lanterns:lantern'],[/sponge/,'sponge:sponge'],[/^tnt$/,'tnt:tnt'],[/honey|beehive|bee_nest/,'bees:honeycomb_block'],
 [/lapis_block/,'wool:blue'],[/redstone_block|redstone_lamp/,'wool:red'],[/bedrock|crying_obsidian|respawn_anchor|dragon_egg|sculk/,'default:obsidian'],
 [/note_block|jukebox|barrel|loom|composter|_table|lectern|beehive/,'default:wood'],[/dispenser|dropper|observer|piston|smoker|furnace|stonecutter|grindstone/,'default:furnace'],
 [/cauldron|anvil|beacon|hopper|chain|spawner|heavy_core/,'default:steelblock'],[/slime_block/,'wool:green'],[/cobweb/,'xpanes:pane_white'],[/cobble/,'default:cobble']];
function guess(n){
 if(SKIP.test(n)||/^(skull|brewing_stand)$/.test(n))return null;
 if(/_door$/.test(n))return'doors:door_wood';
 if(/(mangrove|cherry|pale_oak|bamboo|crimson|warped)_(fence|fence_gate|trapdoor)$/.test(n))return /gate$/.test(n)?'doors:gate_wood':/trapdoor$/.test(n)?'doors:trapdoor':'default:fence_wood';
 const col=/^(light_blue|light_gray|white|orange|magenta|yellow|lime|pink|gray|cyan|purple|blue|brown|green|red|black)_(.+)$/.exec(n);
 if(col){const d=DYE[col[1]],t=col[2];
  if(t==='stained_glass')return'default:glass_'+d;if(t==='stained_glass_pane')return'xpanes:pane_'+d;
  if(t==='glazed_terracotta')return'hardened_clay:terracotta_'+d;if(t==='terracotta')return'hardened_clay:'+d;
  if(/^concrete/.test(t))return'concrete:concrete_'+d;if(/wool|carpet|banner|shulker_box/.test(t))return'wool:'+d}
 if(/glass_pane$/.test(n))return'xpanes:pane';if(/glass$/.test(n))return'default:glass';
 const w=/(dark_oak|pale_oak|oak|spruce|birch|jungle|acacia|mangrove|cherry|crimson|warped|bamboo)(_|$)/.exec(n);
 if(w&&!/mushroom|moss/.test(n)){const[planks,log,stripped]=WOOD[w[1]];
  if(/leaves/.test(n))return w[1]==='spruce'?'default:pine_needles':w[1]==='jungle'?'default:jungleleaves':w[1]==='cherry'?'pink_biome:cherry_blossom_leaves':'default:leaves';
  if(/stripped/.test(n))return stripped;if(/_(log|wood|stem|hyphae)$/.test(n))return log;return planks}
 for(const[re,to]of RULES){const m=re.exec(n);if(m)return typeof to==='function'?to(m):to}
 return undefined}
// id из таблицы; камень из таблицы для не-каменных блоков заменяется более похожим
function lookup(name){const v=BLOCK_MAPPING[name],n=name.replace('minecraft:','');
 if(v===null)return null;if(v&&(v!=='default:stone'||/^(stone|smooth_stone)/.test(n)))return v;
 const g=guess(n);return g===undefined?v:g}

// примерный цвет для предпросмотра (на команды не влияет)
function previewColor(id){
 const R=[[/black|obsidian/,[30,30,34]],[/dark_grey|basalt/,[72,72,76]],[/dark_green|needles|leaves|moss/,[62,105,45]],[/violet|amethyst/,[125,70,170]],[/magenta/,[180,70,170]],[/pink|cherry/,[225,140,165]],[/orange|copper|acacia/,[200,105,40]],[/yellow|gold|glowstone|straw/,[230,195,55]],[/red/,[150,45,40]],[/cyan/,[45,135,145]],[/blue|water|ice/,[70,100,190]],[/green/,[90,160,50]],[/brown|dirt|jungle|tree|chest/,[105,70,45]],[/white|quartz|snow|calcite|birch_wood/,[225,222,215]],[/sand/,[215,200,150]],[/brick/,[150,80,65]],[/wood|door|gate|fence|ladder|shelf/,[165,125,75]],[/glass|pane/,[190,215,225]]];
 const m=R.find(([re])=>re.test(id.replace(/^[a-z_0-9]+:/,'')));return m?m[1]:[150,150,150]}
// "oak_stairs[facing=east,half=top]" -> {id, p2} | null (воздух)
function convert(full,unknown){
 const[raw,st='']=full.replace(/\]$/,'').split('['),name=(raw.includes(':')?raw:'minecraft:'+raw).replace(/soul_(wall_)?torch$/,'$1torch'); // факел душ — обычный факел
 if(/:(cave_|void_)?air$/.test(name))return null;
 const s=Object.fromEntries(st.split(',').map(x=>x.split('='))),shape=(name.match(/_(stairs|slab)$/)||[])[1];
 if(/_door$/.test(name)&&s.half==='upper'||/_bed$/.test(name)&&s.part==='head')return null; // вторую половину занимает та же нода
 let id=lookup(name),p2=0;if(id===null)return null;
 if(shape){
  if(shape==='stairs')p2=(s.half==='top'?{north:20,south:22,east:23,west:21}:{north:0,south:2,east:1,west:3})[s.facing]||0; // у перевёрнутых +X и -X меняются местами
  else if(s.type==='top')p2=20;
  const dbl=s.type==='double';
  if(dbl||!id||!id.startsWith('stairs:')){const b=name.slice(0,-shape.length-1),base=['','_planks','s','_block'].map(e=>lookup(b+e)).find(Boolean);
   if(base)id=dbl||!STAIRABLE.has(base.replace(':','_'))?base:'stairs:'+(shape==='stairs'?'stair_':'slab_')+base.replace(':','_')
   else if(dbl&&id)id=id.replace(/^stairs:slab_([a-z]+)_/,'$1:')}} // двойная плита = полный блок
 // угловые ступени: отдельные ноды innerstair/outerstair
 const corner=shape==='stairs'&&/^(inner|outer)_(left|right)$/.exec(s.shape||'');
 if(corner&&id&&id.startsWith('stairs:stair_')&&FACE[s.facing]){
  const[dx,dz]=FACE[s.facing],k=corner[2]==='left'?1:-1,sx=dz*k,sz=-dx*k,outer=corner[1]==='outer',
   qx=outer?dx+sx:-dx-sx,qz=-(outer?dz+sz:-dz-sz); // квадрант в координатах игры (Z перевёрнут)
  p2=CORNER_P2[(s.half==='top'?'top_':'')+corner[1]][qx+','+qz];
  id=id.replace('stairs:stair_','stairs:'+corner[1]+'stair_')}
 // стеклянные панели и решётки: соединяющаяся нода вместо плоской
 if(/(_pane|:iron_bars)$/.test(name)&&id)id=id==='default:glass'?'xpanes:pane':id.replace(/_flat$/,'');
 // факелы и лестницы: wallmounted (2=+X, 3=-X, 4=+Z, 5=-Z, 1=пол)
 const wall={north:5,south:4,west:2,east:3}[s.facing];
 if(name==='minecraft:torch'){id='default:torch';p2=1}
 else if(name==='minecraft:wall_torch'){id='default:torch_wall';p2=wall||5}
 else if(name==='minecraft:ladder')p2=wall||5;
 // люки
 if(/_trapdoor$/.test(name)&&id){const side={north:2,south:0,east:3,west:1}[s.facing]||0;
  if(s.open==='true'){id+='_open';p2=side}else p2=s.half==='top'?20:side}
 const turn={north:0,east:1,south:2,west:3}[s.facing]||0;
 if(/_door$/.test(name)&&id){if(!/_[ab]$/.test(id))id+='_a';if(s.hinge==='right')id=id.replace(/_a$/,'_b');p2=turn}
 if(/_fence_gate$/.test(name)&&id){p2=turn;if(s.open==='true')id+='_open'}
 if(/_bed$/.test(name)){const color={light_blue:'cyan',lime:'green',green:'dark_green',gray:'dark_grey',light_gray:'grey',purple:'violet'},n=name.slice(10,-4);
  id='beds:bed_'+(color[n]||n);p2={north:0,east:1,south:2,west:3}[s.facing]||0}
 if(!shape&&s.axis)p2=({x:12,z:4})[s.axis]||0; // брёвна
 if(/:(chest|trapped_chest|ender_chest|furnace|carved_pumpkin|jack_o_lantern)$/.test(name))p2=({north:2,south:0,east:3,west:1})[s.facing]||0;
 let unk='';if(!id){unknown.add(name);id='default:stone';unk=name}
 return{id,p2,unk}}

const FACE={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]}; // dx, dz в Minecraft
const CORNER_P2={outer:{'-1,1':0,'1,1':1,'1,-1':2,'-1,-1':3},inner:{'1,-1':0,'-1,-1':1,'-1,1':2,'1,1':3},
 top_outer:{'1,1':20,'-1,1':21,'-1,-1':22,'1,-1':23},top_inner:{'-1,-1':20,'1,-1':21,'1,1':22,'-1,1':23}};
// .schematic не хранит форму угла: считаем по соседям, как Minecraft. at(dx,dz) — ступень рядом или null
function stairShape(me,at){
 const[dx,dz]=FACE[me.f],turned=o=>o&&o.half===me.half&&(FACE[o.f][0]===0)!==(dx===0),
  free=(a,b)=>{const o=at(a,b);return!o||o.f!==me.f||o.half!==me.half},
  side=o=>FACE[o.f][0]===dz&&FACE[o.f][1]===-dx?'left':'right';
 let o=at(dx,dz);if(turned(o)&&free(-FACE[o.f][0],-FACE[o.f][1]))return'outer_'+side(o);
 o=at(-dx,-dz);if(turned(o)&&free(FACE[o.f][0],FACE[o.f][1]))return'inner_'+side(o);
 return''}
// Z переворачивается: в Minecraft север это -Z, в игре +Z, иначе постройка выходит зеркальной
async function parseSchematic(buf){
 const head=new Uint8Array(buf,0,2);
 if(head[0]===80&&head[1]===75){const w=await readWorld(buf); // ZIP = сохранение мира
  return buildStructure(w.W,w.H,w.L,w.names,w.idx,true)}
 let n=readNBT(await gunzip(buf));n=n.Schematic||n;
 const W=n.Width&0xffff,H=n.Height&0xffff,L=n.Length&0xffff,total=W*H*L;
 if(!total||total>1e8)throw new Error('size');
 let names=[],idx=new Uint16Array(total);
 const pal=n.Palette||(n.Blocks&&n.Blocks.Palette),data=n.BlockData||(n.Blocks&&n.Blocks.Data);
 if(pal){for(const k in pal)names[pal[k]]=k;
  for(let i=0,p=0;i<total;i++){let v=0,s=0,b;do{b=data[p++];v|=(b&127)<<s;s+=7}while(b&128);idx[i]=v}}
 else{const seen=new Map();
  for(let i=0;i<total;i++){const key=(n.Blocks[i]&255)*16+(n.Data[i]&15);let k=seen.get(key);
   if(k===undefined){k=names.push(oldName(key>>4,key&15))-1;seen.set(key,k)}idx[i]=k}}
 return buildStructure(W,H,L,names,idx,!!pal)}
// общая часть: имена блоков и индексы (x+z*W+y*W*L) -> список блоков игры; hasStates: формы уже записаны в именах
function buildStructure(W,H,L,names,idx,hasStates){
 const total=W*H*L;
 const unknown=new Set(),entries=[],ids=new Map(),entry=nm=>{const c=convert(nm,unknown);if(!c)return null;
  const key=c.id+'|'+c.unk,src=nm.split('[')[0].replace('minecraft:','');
  if(!ids.has(key)){const known=PALETTE.find(e=>e[0]===c.id||c.id.endsWith(e[0].replace(':','_')));
   const e=[c.id,...(known?known.slice(1,4):previewColor(c.id)),'sch',0];
   e.orig=c.id;e.unk=c.unk;e.src=new Set();ids.set(key,entries.push(e)-1)}
  entries[ids.get(key)].src.add(src);
  return[ids.get(key),c.p2]},map=names.map(entry);
 const stairs=hasStates?[]:names.map(nm=>{const m=/_stairs\[facing=(\w+),half=(\w+)\]/.exec(nm);return m&&{f:m[1],half:m[2]}}),corners=new Map();
 // ступень в старой схеме: при повороте соседней ступени берём угловую ноду
 const cornered=(k,x,mz,y)=>{const me=stairs[k];
  const shape=stairShape(me,(dx,dz)=>{const a=x+dx,b=mz+dz;return a<0||b<0||a>=W||b>=L?null:stairs[idx[a+b*W+y*W*L]]});
  if(!shape)return map[k];const key=k+shape;
  if(!corners.has(key))corners.set(key,entry(names[k].replace(']',',shape='+shape+']')));
  return corners.get(key)};
 const base=PALETTE.length,grid=new Int16Array(total).fill(-1);let count=0; // grid: x+W*(y+H*z)
 for(let i=0;i<total;i++)if(map[idx[i]])count++;
 const list=new Int16Array(count*6);let o=0;
 for(let y=0;y<H;y++)for(let z=0;z<L;z++)for(let i=0;i<W;i++){const x=(y+z)&1?W-1-i:i,mz=L-1-z,k=idx[x+mz*W+y*W*L],m=stairs[k]?cornered(k,x,mz,y):map[k];
  if(m){grid[x+W*(y+H*z)]=base+m[0];list[o]=x;list[o+1]=y;list[o+2]=z;list[o+3]=base+m[0];list[o+5]=m[1];o+=6}}
 return{list,grid,X:W,Y:H,Z:L,entries,unknown:unknown.size}}

const HUGE=500000; // больше блоков: быстрые команды не помещаются в память браузера
// временно добавляет блоки схемы в палитру, чтобы использовать общие preview и buildCommands
function withSchemPalette(fn){const n=PALETTE.length;if(schem)PALETTE.push(...schem.entries);try{return fn()}finally{PALETTE.length=n}}
function lockModelSettings(on){['size','cat','fill','shapes'].forEach(i=>$(i).disabled=on);$('crop').style.display=on?'':'none'}
// для предпросмотра: только блоки, у которых есть пустой сосед (изнутри остальные всё равно не видны)
function surfaceOnly({list,grid,X,Y,Z}){const out=new Int16Array(list.length);let n=0;
 const has=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<X&&y<Y&&z<Z&&grid[x+X*(y+Y*z)]>=0;
 for(let i=0;i<list.length;i+=6){const x=list[i],y=list[i+1],z=list[i+2];
  if(has(x-1,y,z)&&has(x+1,y,z)&&has(x,y-1,z)&&has(x,y+1,z)&&has(x,y,z-1)&&has(x,y,z+1))continue;
  for(let k=0;k<6;k++)out[n++]=list[i+k]}
 return out.subarray(0,n)}
// Вырезает кусок. Границы как в предпросмотре, с 1 и включительно; Z внутри списка перевёрнут (координаты игры)
function cropStructure(s,[x1,x2,y1,y2,z1,z2]){
 const x0=x1-1,y0=y1-1,z0=s.Z-z2,X=x2-x1+1,Y=y2-y1+1,Z=z2-z1+1,L=s.list,
  inside=i=>{const x=L[i]-x0,y=L[i+1]-y0,z=L[i+2]-z0;return x>=0&&y>=0&&z>=0&&x<X&&y<Y&&z<Z};
 let n=0;for(let i=0;i<L.length;i+=6)if(inside(i))n++;
 const list=new Int16Array(n*6),grid=new Int16Array(X*Y*Z).fill(-1);let o=0;
 for(let i=0;i<L.length;i+=6)if(inside(i)){const x=L[i]-x0,y=L[i+1]-y0,z=L[i+2]-z0;
  list.set([x,y,z,L[i+3],L[i+4],L[i+5]],o);o+=6;grid[x+X*(y+Y*z)]=L[i+3]}
 return{...s,list,grid,X,Y,Z,shift:[x0,y0,z0]}}
// поворот на 90° по часовой стрелке, если смотреть сверху в игре: +Z -> +X
function turnParam2(id,p){
 if(/^default:(torch|ladder)/.test(id))return{4:2,2:5,5:3,3:4}[p]??p; // wallmounted
 if(p<4)return(p+1)%4;                      // обычный facedir
 if(p>=20)return 20+(p-20+3)%4;             // перевёрнутые крутятся в обратную сторону
 return p===4?12:p===12?4:p}                // брёвна: ось Z <-> ось X
function rotateStructure(s){
 const{X,Y,Z,list:L,entries}=s,base=PALETTE.length,at=new Int32Array(X*Y*Z).fill(-1),list=new Int16Array(L.length),grid=new Int16Array(X*Y*Z).fill(-1);
 for(let i=0;i<L.length;i+=6)at[L[i+2]+Z*(L[i+1]+Y*(X-1-L[i]))]=i; // новые x=z, z=X-1-x, ширина Z, длина X
 let o=0;
 for(let y=0;y<Y;y++)for(let z=0;z<X;z++)for(let i=0;i<Z;i++){const x=(y+z)&1?Z-1-i:i,a=at[x+Z*(y+Y*z)];if(a<0)continue;
  const id=entries[L[a+3]-base][0];
  list.set([x,y,z,L[a+3],L[a+4],turnParam2(id,L[a+5])],o);o+=6;grid[x+Z*(y+Y*z)]=L[a+3]}
 return{...s,list,grid,X:Z,Z:X,turned:true}}
let whole=null; // вся постройка; schem — выбранная часть
const CROP=['x1','x2','y1','y2','z1','z2'];
function showStructure(s){schem=s;
 const k=Math.max(s.X,s.Y,s.Z)/3,pv=surfaceOnly(s);
 for(let i=2;i<pv.length;i+=6)pv[i]=s.Z-1-pv[i]; // предпросмотр показываем как в Minecraft
 withSchemPalette(()=>preview(pv,new THREE.Vector3(-s.X/2/k,-s.Y/2/k,-s.Z/2/k),k));
 const[a,b,c]=s.shift||[0,0,0];
 $('dims').textContent='Схема: '+s.X+' × '+s.Y+' × '+s.Z+', блоков: '+s.list.length/6+((a||b||c)&&!s.turned?' · чтобы куски стыковались, прибавьте к координатам X +'+a+', Y +'+b+', Z +'+c:'');
 $('res').style.display='none';chunks=[];$('go').disabled=false;estimateParts();resetCam()}
function applyCrop(){
 const max=[whole.X,whole.X,whole.Y,whole.Y,whole.Z,whole.Z],v=CROP.map((id,i)=>Math.min(max[i],Math.max(1,$(id).value|0||(i%2?max[i]:1))));
 for(let i=0;i<6;i+=2)if(v[i]>v[i+1])[v[i],v[i+1]]=[v[i+1],v[i]];
 CROP.forEach((id,i)=>$(id).value=v[i]);
 const full=v.every((n,i)=>n===(i%2?max[i]:1)),s=full?whole:cropStructure(whole,v);
 if(!s.list.length)return toast('В этой части нет блоков',1);
 let r=s;for(let i=0;i<+$('turn').value;i++)r=rotateStructure(r);
 showStructure(r)}
function resetCrop(){$('turn').value=0;[whole.X,whole.Y,whole.Z].forEach((n,i)=>{$(CROP[i*2]).value=1;$(CROP[i*2+1]).value=n});showStructure(whole)}
async function loadSchematic(f){
 try{toast('Чтение схемы...');const s=await parseSchematic(await f.arrayBuffer());
  if(!s.list.length)return toast('Схема пуста',1);
  if(model){scene.remove(model);model=null}msize=null;whole=s;lockModelSettings(true);
  [...CROP,'turn'].forEach(id=>$(id).onchange=applyCrop);$('cropreset').onclick=resetCrop;
  applyReplacements(s.entries);resetCrop();renderReplacements();
  $('est').textContent=s.unknown?'Неизвестных типов (станут камнем, замените ниже): '+s.unknown:'';
  toast('Схема загружена')
 }catch(e){console.error(e);toast(/[а-я]/i.test(e.message)?e.message:'Не удалось прочитать схему',1)}}
// Быстрые команды для огромных схем: запоминаем только границы частей, текст части строится по запросу
function lazyShortChunks(s,cs){
 const L=s.list,cost=i=>{let n=1+(L[i+5]?1:0);for(let a=0;a<3;a++)if(L[i+a]!==(i?L[i-6+a]:0))n++;return n};
 let total=0;for(let i=0;i<L.length;i+=6)total+=cost(i);
 const size=cs<0?Math.ceil(total/-cs):cs,starts=[0];
 for(let i=0,n=0;i<L.length;i+=6){const c=cost(i);if(n+c>size&&n){starts.push(i);n=0}n+=c}
 const text=k=>withSchemPalette(()=>{const out=[],end=k+1<starts.length?starts[k+1]:L.length;
  for(let i=starts[k];i<end;i+=6){
   for(let a=0;a<3;a++){const d=L[i+a]-(i?L[i-6+a]:0);if(d)out.push('/shift '+'xyz'[a]+' '+d)}
   out.push('/s '+blockId(L,i));if(L[i+5])out.push('/param2 '+L[i+5])}
  return out.join('\n')});
 const parts=[];starts.forEach((_,k)=>Object.defineProperty(parts,k,{get:()=>text(k),enumerable:true}));
 return{parts,total}}
// части по участкам 64×64: игрок стоит рядом с участком, и игра успевает его прогрузить
const TILE=64;
function tileChunks(s,off,cs,absorb){
 const out=[],labels=[],size=cs<0?29000:cs;let total=0;
 for(let z=0;z<s.Z;z+=TILE)for(let x=0;x<s.X;x+=TILE){
  const x2=Math.min(x+TILE,s.X),z2=Math.min(z+TILE,s.Z), // z, z2 — в координатах игры
   t=cropStructure(s,[x+1,x2,1,s.Y,s.Z-z2+1,s.Z-z]);
  if(!t.list.length)continue;
  const lines=withSchemPalette(()=>buildCommands(t,'std',[off[0]+x,off[1],off[2]+z],absorb));total+=lines.length;
  for(const part of chunkLines(lines,'std',size)){out.push(part);
   labels.push('встаньте у X '+(off[0]+((x+x2)>>1))+', Z '+(off[2]+((z+z2)>>1)))}}
 return{chunks:out,labels,total}}
let partLabels=[];
// одна и та же логика для подсчёта заранее и для построения
function calcSchem(){
 const mode=$('mode').value,off=[+$('ox').value|0,+$('oy').value|0,+$('oz').value|0],cs=+$('cs').value;
 if(mode==='std'&&$('tiles').checked){const r=tileChunks(schem,off,cs,$('absorb').checked);return{chunks:r.chunks,labels:r.labels,total:r.total}}
 if(mode==='short'){const r=lazyShortChunks(schem,cs);return{chunks:r.parts,labels:[],total:r.total}}
 const lines=withSchemPalette(()=>buildCommands(schem,mode,off,$('absorb').checked));return{chunks:chunkLines(lines,mode,cs),labels:[],total:lines.length}}
let estTimer=0;
function estimateParts(){
 clearTimeout(estTimer);const o=$('partest');o.textContent='';
 if(!schem)return;
 if(schem.list.length/6>HUGE){o.textContent='Постройка очень большая: число частей будет после построения';return}
 o.textContent='Считаю части…';
 estTimer=setTimeout(()=>{if(!schem)return;try{const r=calcSchem();o.textContent='Будет частей: '+r.chunks.length+' · команд: '+r.total.toLocaleString('ru')}
  catch(e){console.error(e);o.textContent='Не удалось посчитать части'}},150)}
['mode','cs','absorb','tiles','ox','oy','oz'].forEach(id=>$(id).addEventListener('change',estimateParts));
function processSchem(){
 const r=calcSchem(),total=r.total;chunks=r.chunks;partLabels=r.labels;
 const sel=$('part');sel.innerHTML='';for(let k=0;k<chunks.length;k++)sel.add(new Option('Часть '+(k+1)+' из '+chunks.length+(partLabels[k]?' · '+partLabels[k]:''),k));
 $('info').textContent='Блоков: '+schem.list.length/6+' · команд: '+total+' · частей: '+chunks.length;
 $('res').style.display='block';show();toast('Готово!')}

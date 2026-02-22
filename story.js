/**
 * story.js — 剧情数据模块
 * 包含所有章节剧情、怪物、道具、NPC、成就数据
 */

// ============================================================
// 道具数据库
// ============================================================
const ITEMS = {
    health_potion: {
        id: 'health_potion',
        name: '生命药水',
        icon: '🧪',
        desc: '恢复 30 点生命值',
        type: 'consumable',
        effect: { hp: 30 },
        price: 10
    },
    mana_potion: {
        id: 'mana_potion',
        name: '魔力药水',
        icon: '💧',
        desc: '恢复 20 点魔力值',
        type: 'consumable',
        effect: { mp: 20 },
        price: 15
    },
    super_potion: {
        id: 'super_potion',
        name: '高级生命药水',
        icon: '⚗️',
        desc: '恢复 80 点生命值',
        type: 'consumable',
        effect: { hp: 80 },
        price: 30
    },
    wooden_sword: {
        id: 'wooden_sword',
        name: '木剑',
        icon: '🗡️',
        desc: '一把朴素的木制长剑',
        type: 'weapon',
        effect: { atk: 5 },
    },
    iron_sword: {
        id: 'iron_sword',
        name: '精灵之刃',
        icon: '⚔️',
        desc: '精灵族锻造的铁剑，锋利无比',
        type: 'weapon',
        effect: { atk: 12 },
    },
    flame_sword: {
        id: 'flame_sword',
        name: '烈焰圣剑',
        icon: '🔥',
        desc: '蕴含火焰之力的神圣之剑',
        type: 'weapon',
        effect: { atk: 22 },
    },
    dragon_slayer: {
        id: 'dragon_slayer',
        name: '屠龙剑',
        icon: '✨',
        desc: '传说中唯一能伤害巨龙的神剑',
        type: 'weapon',
        effect: { atk: 35 },
    },
    leather_armor: {
        id: 'leather_armor',
        name: '皮甲',
        icon: '🥋',
        desc: '轻便的皮革护甲',
        type: 'armor',
        effect: { def: 3 },
    },
    iron_armor: {
        id: 'iron_armor',
        name: '铁甲',
        icon: '🛡️',
        desc: '坚固的铁制铠甲',
        type: 'armor',
        effect: { def: 8 },
    },
    dragon_armor: {
        id: 'dragon_armor',
        name: '龙鳞甲',
        icon: '🐉',
        desc: '用龙鳞锻造的传说铠甲',
        type: 'armor',
        effect: { def: 15 },
    },
    magic_book: {
        id: 'magic_book',
        name: '魔法书',
        icon: '📖',
        desc: '记载着古老魔法的典籍，习得火球术',
        type: 'skill',
        effect: { skill: 'fireball' },
    },
    ice_crystal: {
        id: 'ice_crystal',
        name: '冰霜水晶',
        icon: '❄️',
        desc: '蕴含寒冰之力，习得冰霜之矛',
        type: 'skill',
        effect: { skill: 'ice_spear' },
    },
    herbs: {
        id: 'herbs',
        name: '草药',
        icon: '🌿',
        desc: '森林中采集的草药，恢复 15 点生命',
        type: 'consumable',
        effect: { hp: 15 },
        price: 5
    },
    elf_blessing: {
        id: 'elf_blessing',
        name: '精灵的祝福',
        icon: '🧚',
        desc: '精灵女王的祝福，永久提升 10 点最大生命',
        type: 'buff',
        effect: { maxHp: 10 },
    },
    fire_resist_ring: {
        id: 'fire_resist_ring',
        name: '抗火之戒',
        icon: '💍',
        desc: '减少受到的火焰伤害',
        type: 'accessory',
        effect: { fireResist: 0.3 },
    },
    atk_amulet: {
        id: 'atk_amulet',
        name: '力量护符',
        icon: '📿',
        desc: '永久增加 5 点攻击力',
        type: 'buff',
        effect: { atk: 5 },
    },
};

// ============================================================
// 技能数据
// ============================================================
const SKILLS = {
    slash: {
        id: 'slash',
        name: '重斩',
        icon: '⚔️',
        desc: '全力挥剑造成 1.5 倍伤害',
        mpCost: 5,
        multiplier: 1.5,
        type: 'physical'
    },
    fireball: {
        id: 'fireball',
        name: '火球术',
        icon: '🔥',
        desc: '发射火球造成魔法伤害',
        mpCost: 8,
        power: 25,
        type: 'magic'
    },
    ice_spear: {
        id: 'ice_spear',
        name: '冰霜之矛',
        icon: '❄️',
        desc: '召唤冰矛造成魔法伤害并降低敌人攻击',
        mpCost: 10,
        power: 20,
        type: 'magic',
        debuff: { atk: -3, turns: 2 }
    },
    heal: {
        id: 'heal',
        name: '治愈术',
        icon: '💚',
        desc: '恢复 25 点生命值',
        mpCost: 6,
        power: 25,
        type: 'heal'
    },
    dragon_flame: {
        id: 'dragon_flame',
        name: '龙焰',
        icon: '🐲',
        desc: '巨龙喷出毁灭之焰',
        mpCost: 0,
        power: 40,
        type: 'magic'
    },
    tail_sweep: {
        id: 'tail_sweep',
        name: '龙尾横扫',
        icon: '💥',
        desc: '巨龙挥尾横扫',
        mpCost: 0,
        multiplier: 1.8,
        type: 'physical'
    },
    dark_roar: {
        id: 'dark_roar',
        name: '暗黑咆哮',
        icon: '😈',
        desc: '无敌暴龙战神释放暗黑咆哮，降低勇者全属性',
        mpCost: 0,
        power: 15,
        type: 'magic',
        debuff: { atk: -5, def: -3, turns: 3 }
    }
};

// ============================================================
// 怪物数据库
// ============================================================
const MONSTERS = {
    forest_wolf: {
        id: 'forest_wolf',
        name: '森林狼',
        icon: '🐺',
        hp: 35,
        maxHp: 35,
        atk: 8,
        def: 2,
        exp: 15,
        gold: 8,
        skills: [],
        dropItems: [{ id: 'herbs', chance: 0.4 }]
    },
    forest_wolf_alpha: {
        id: 'forest_wolf_alpha',
        name: '森林狼王',
        icon: '🐺',
        hp: 55,
        maxHp: 55,
        atk: 12,
        def: 4,
        exp: 25,
        gold: 15,
        skills: [],
        dropItems: [{ id: 'health_potion', chance: 0.5 }]
    },
    dark_slime: {
        id: 'dark_slime',
        name: '暗黑史莱姆',
        icon: '🟣',
        hp: 20,
        maxHp: 20,
        atk: 5,
        def: 1,
        exp: 8,
        gold: 5,
        skills: [],
        dropItems: [{ id: 'herbs', chance: 0.3 }]
    },
    gargoyle: {
        id: 'gargoyle',
        name: '石像鬼守卫',
        icon: '🗿',
        hp: 90,
        maxHp: 90,
        atk: 15,
        def: 10,
        exp: 50,
        gold: 30,
        skills: ['slash'],
        dropItems: [{ id: 'mana_potion', chance: 0.6 }],
        isBoss: true
    },
    fire_elemental: {
        id: 'fire_elemental',
        name: '火焰精灵',
        icon: '🔥',
        hp: 45,
        maxHp: 45,
        atk: 14,
        def: 3,
        exp: 20,
        gold: 12,
        skills: [],
        dropItems: [{ id: 'mana_potion', chance: 0.3 }]
    },
    fire_giant: {
        id: 'fire_giant',
        name: '火焰巨人',
        icon: '👹',
        hp: 130,
        maxHp: 130,
        atk: 20,
        def: 8,
        exp: 70,
        gold: 50,
        skills: ['fireball'],
        dropItems: [{ id: 'super_potion', chance: 0.5 }, { id: 'fire_resist_ring', chance: 0.4 }],
        isBoss: true
    },
    dragon_zjw: {
        id: 'dragon_zjw',
        name: '邪恶巨龙·无敌暴龙战神',
        icon: '🐉',
        hp: 300,
        maxHp: 300,
        atk: 28,
        def: 15,
        exp: 999,
        gold: 999,
        skills: ['dragon_flame', 'tail_sweep', 'dark_roar'],
        dropItems: [],
        isBoss: true,
        phases: [
            { hpPercent: 1.0, name: '巨龙形态', desc: '无敌暴龙战神以巨龙之姿傲视一切' },
            { hpPercent: 0.5, name: '狂暴形态', desc: '「区区勇者曾俊文！我要让你化为灰烬！」无敌暴龙战神进入狂暴状态！攻击力和速度大幅提升！', atkBoost: 10, defBoost: 5 },
            { hpPercent: 0.2, name: '绝望形态', desc: '「不...不可能！我是无敌的！」无敌暴龙战神开始疯狂攻击，但防御出现破绽！', atkBoost: 20, defBoost: -5 }
        ]
    },
    skeleton: {
        id: 'skeleton',
        name: '骷髅兵',
        icon: '💀',
        hp: 40,
        maxHp: 40,
        atk: 10,
        def: 5,
        exp: 18,
        gold: 10,
        skills: [],
        dropItems: [{ id: 'health_potion', chance: 0.3 }]
    },
    dark_mage: {
        id: 'dark_mage',
        name: '暗黑法师',
        icon: '🧙',
        hp: 50,
        maxHp: 50,
        atk: 18,
        def: 3,
        exp: 30,
        gold: 20,
        skills: ['fireball'],
        dropItems: [{ id: 'mana_potion', chance: 0.5 }]
    }
};

// ============================================================
// 章节剧情数据
// ============================================================
const STORY = {
    // ========================================
    // 序章：宁静的村庄
    // ========================================
    prologue: {
        id: 'prologue',
        title: '序章 · 灾厄降临',
        scenes: {
            start: {
                text: [
                    '在大陆的边缘，有一个名叫「晨风村」的宁静小村庄。',
                    '你——一名年轻的村民，每天过着平凡而安宁的生活。',
                    '今天和往常一样，你正在村口的广场上练习着剑术……',
                    '突然，天空被一片不祥的阴影所笼罩。'
                ],
                next: 'dragon_attack'
            },
            dragon_attack: {
                text: [
                    '🐉 一头巨大的黑龙从天而降！',
                    '它的名字响彻整个大陆——',
                    '👿 「我是无敌暴龙战神！这个世界的一切都将在我的火焰中燃烧殆尽！」',
                    '巨龙吐出熊熊烈焰，村庄瞬间被火海吞噬。',
                    '你的家人、朋友……一切都在火焰中化为灰烬。',
                    '你从一片废墟中苏醒，手握着父亲留下的一把旧木剑。'
                ],
                rewards: { items: ['wooden_sword', 'health_potion', 'health_potion', 'herbs'] },
                next: 'oath'
            },
            oath: {
                text: [
                    '「无敌暴龙战神……我绝不会放过你的！」',
                    '你紧握着木剑，眼中燃烧着复仇的火焰。',
                    '村中的长老拖着受伤的身体走到你面前：',
                    '「曾俊文，孩子……要打败无敌暴龙战神，你需要找到传说中的【屠龙剑】。」',
                    '「传闻它就藏在大陆深处的某个地方……踏上旅途吧。」',
                    '「先穿过东面的幽暗森林，那里的精灵或许能帮助你。」'
                ],
                choices: [
                    { text: '⚔️「我发誓，一定会斩杀那条恶龙！」', next: 'chapter1', nextChapter: 'chapter1' },
                    { text: '🙏「长老，请多保重。我会回来的。」', next: 'chapter1', nextChapter: 'chapter1', rewards: { items: ['herbs'] } }
                ]
            }
        }
    },

    // ========================================
    // 第一章：幽暗森林
    // ========================================
    chapter1: {
        id: 'chapter1',
        title: '第一章 · 幽暗森林',
        scenes: {
            start: {
                text: [
                    '你踏入了幽暗森林。',
                    '阳光几乎无法穿透头顶密集的树冠，四周弥漫着潮湿的雾气。',
                    '隐约能听到远处传来的嘶吼声……'
                ],
                choices: [
                    { text: '🛤️ 沿着主路前进', next: 'main_path' },
                    { text: '🌲 走入密林深处探索', next: 'deep_forest' }
                ]
            },
            main_path: {
                text: [
                    '你沿着一条勉强可辨的小径前进。',
                    '突然，两只森林狼从灌木丛中扑出！'
                ],
                battle: { enemies: ['forest_wolf', 'forest_wolf'] },
                next: 'after_wolves'
            },
            deep_forest: {
                text: [
                    '你冒险走入密林深处，脚下的落叶沙沙作响。',
                    '在一棵古老的大树下，你发现了一些草药。',
                    '但这里的气氛越来越诡异……',
                    '一只暗黑史莱姆从阴影中现身！'
                ],
                rewards: { items: ['herbs', 'herbs'] },
                battle: { enemies: ['dark_slime'] },
                next: 'after_wolves'
            },
            after_wolves: {
                text: [
                    '战斗结束后，你继续前进。',
                    '在一片空地上，你看到一个身影——',
                    '一位银发的精灵女性正站在溪流边。',
                    '🧝‍♀️「你好，旅人。我是精灵族的莉莉安。」',
                    '「你身上有战斗的气息……是要去讨伐那条恶龙吗？」'
                ],
                choices: [
                    { text: '「是的，我要为村庄复仇！」', next: 'elf_help' },
                    { text: '「你知道关于无敌暴龙战神的事情吗？」', next: 'elf_info' }
                ]
            },
            elf_help: {
                text: [
                    '莉莉安微微点头：',
                    '🧝‍♀️「勇气可嘉，曾俊文。但你现在的力量还远远不够。」',
                    '「拿着这把精灵之刃吧，它会在战斗中助你一臂之力。」',
                    '「向东继续走，穿过森林就能到达古老神殿。」',
                    '「那里也许有能帮助你的力量。」',
                    '✨ 获得了【精灵之刃】！攻击力大幅提升！'
                ],
                rewards: { items: ['iron_sword'] },
                next: 'wolf_king_encounter'
            },
            elf_info: {
                text: [
                    '莉莉安的表情变得严肃：',
                    '🧝‍♀️「无敌暴龙战神……那是一头古老的黑龙。」',
                    '「数百年前它曾被勇者封印，但封印已经解除了。」',
                    '「它的力量极其强大，普通武器对它无效。」',
                    '「不过……你有一股特别的气息。也许你就是命中注定的勇者。」',
                    '「这是精灵女王的祝福，收好它。再拿上这把精灵之刃。」',
                    '✨ 获得了【精灵之刃】和【精灵的祝福】！'
                ],
                rewards: { items: ['iron_sword', 'elf_blessing'] },
                next: 'wolf_king_encounter'
            },
            wolf_king_encounter: {
                text: [
                    '告别莉莉安后，你继续向东前进。',
                    '然而在森林的出口，一只巨大的狼挡住了去路。',
                    '🐺 森林狼王低沉地嘶吼着，它的眼中闪烁着凶光！'
                ],
                battle: { enemies: ['forest_wolf_alpha'] },
                next: 'chapter1_end'
            },
            chapter1_end: {
                text: [
                    '你击败了森林狼王！',
                    '穿过森林的出口，眼前豁然开朗。',
                    '远处，一座宏伟的古老神殿矗立在山丘之上，',
                    '被神秘的光芒所笼罩。',
                    '「那里就是……古老神殿。」',
                    '你深吸一口气，向着神殿走去。'
                ],
                rewards: { items: ['health_potion'] },
                next: 'chapter2_start',
                nextChapter: 'chapter2'
            }
        }
    },

    // ========================================
    // 第二章：古老神殿
    // ========================================
    chapter2: {
        id: 'chapter2',
        title: '第二章 · 古老神殿',
        scenes: {
            start: {
                text: [
                    '你来到了古老神殿的大门前。',
                    '巨大的石门上刻满了古老的符文，散发着微弱的蓝光。',
                    '石门中央有两个凹槽，旁边的石碑上刻着：',
                    '📜「智慧以光为引，勇气以焰为证。」'
                ],
                choices: [
                    { text: '🔍 仔细观察石碑上的文字', next: 'examine_puzzle' },
                    { text: '💪 尝试用蛮力推开石门', next: 'force_door' }
                ]
            },
            examine_puzzle: {
                text: [
                    '你仔细研究石碑上的文字……',
                    '「智慧以光为引」——左边的凹槽似乎需要某种发光的东西。',
                    '「勇气以焰为证」——右边的凹槽散发着微微的热量。',
                    '你回忆起森林中的精灵曾说过，精灵之刃蕴含着光芒……',
                    '你将精灵之刃靠近左侧凹槽，果然发出了耀眼的光芒！',
                    '然后你点燃了右侧的火焰。',
                    '💫 石门缓缓打开了！'
                ],
                rewards: { exp: 20 },
                next: 'temple_hall'
            },
            force_door: {
                text: [
                    '你用尽全力推向石门！',
                    '石门纹丝不动，反而触发了一个陷阱——',
                    '⚡ 一道闪电从石门中射出！',
                    '你受到了伤害，但还是挺了过来。',
                    '……看来必须按照正规方式开门。',
                    '你仔细观察石碑，发现了解法。',
                    '💫 石门终于打开了。'
                ],
                effect: { damage: 15 },
                rewards: { exp: 10 },
                next: 'temple_hall'
            },
            temple_hall: {
                text: [
                    '你进入了神殿的大厅。',
                    '大厅中央有一个发光的祭坛，上面放着一本古老的书籍。',
                    '四周的墙壁上刻着各种魔法阵，闪烁着神秘的光芒。',
                    '突然，两具骷髅兵从地下钻出！',
                    '💀「入侵者……消灭……保护……魔法书……」'
                ],
                battle: { enemies: ['skeleton', 'skeleton'] },
                next: 'after_skeletons'
            },
            after_skeletons: {
                text: [
                    '击散了骷髅兵后，你走向祭坛。',
                    '放在上面的是一本泛着金光的【魔法书】。',
                    '你翻开书页，一股魔力涌入你的体内！',
                    '✨ 你习得了【火球术】！',
                    '💡 但深处似乎还有什么东西……'
                ],
                rewards: { items: ['magic_book'] },
                choices: [
                    { text: '📖 继续探索神殿深处', next: 'temple_deep' },
                    { text: '🚪 拿了魔法书就离开', next: 'temple_exit_early' }
                ]
            },
            temple_deep: {
                text: [
                    '你沿着楼梯走向神殿深处。',
                    '在最底层，你发现了一个隐藏的房间。',
                    '房间中央有一颗散发着寒气的水晶。',
                    '❄️ 这是一颗【冰霜水晶】！蕴含着强大的冰系魔力。',
                    '但在你伸手触碰水晶的瞬间——',
                    '一只巨大的石像鬼从天花板上落下！',
                    '🗿「守护……神殿……不朽……」'
                ],
                rewards: { items: ['ice_crystal'] },
                battle: { enemies: ['gargoyle'] },
                next: 'temple_end'
            },
            temple_exit_early: {
                text: [
                    '你决定不再深入，带着魔法书向出口走去。',
                    '在出口处，一只暗黑法师挡住了去路。',
                    '🧙「以为拿了魔法书就能走了吗？」'
                ],
                battle: { enemies: ['dark_mage'] },
                next: 'temple_end'
            },
            temple_end: {
                text: [
                    '你走出了古老神殿，感觉自己变得更加强大了。',
                    '远方的天空中，乌云密布，红色的闪电划过天际。',
                    '那是来自火焰山脉的方向。',
                    '🧝‍♀️ 莉莉安的声音在你脑海中响起：',
                    '「勇者，火焰山脉中住着一位传奇铁匠。」',
                    '「只有他能帮你锻造出屠龙剑……但道路十分危险。」',
                    '你握紧手中的剑，向火焰山脉进发！'
                ],
                rewards: { items: ['health_potion', 'mana_potion'] },
                next: 'chapter3_start',
                nextChapter: 'chapter3'
            }
        }
    },

    // ========================================
    // 第三章：火焰山脉
    // ========================================
    chapter3: {
        id: 'chapter3',
        title: '第三章 · 火焰山脉',
        scenes: {
            start: {
                text: [
                    '你来到了火焰山脉的入口。',
                    '灼热的空气扑面而来，脚下的岩石滚烫无比。',
                    '远处不断有岩浆喷涌而出，火焰精灵在岩浆中嬉戏。',
                    '你需要找到一条安全的路径登上山顶。'
                ],
                choices: [
                    { text: '🏔️ 走岩石栈道（相对安全）', next: 'rock_path' },
                    { text: '🌋 穿过熔岩地带（可能有宝藏）', next: 'lava_path' }
                ]
            },
            rock_path: {
                text: [
                    '你沿着岩石栈道小心翼翼地前进。',
                    '虽然路途遥远，但至少不用面对滚烫的岩浆。',
                    '然而在半山腰，几只火焰精灵注意到了你！'
                ],
                battle: { enemies: ['fire_elemental'] },
                next: 'halfway_up'
            },
            lava_path: {
                text: [
                    '你大胆地选择了穿过熔岩地带。',
                    '在一块冷却的岩石上，你发现了一枚闪闪发光的戒指！',
                    '💍 获得了【抗火之戒】！减少火焰伤害！',
                    '但紧接着，两只火焰精灵发现了你！'
                ],
                rewards: { items: ['fire_resist_ring'] },
                battle: { enemies: ['fire_elemental', 'fire_elemental'] },
                next: 'halfway_up'
            },
            halfway_up: {
                text: [
                    '继续向上攀登，你终于看到了一个洞穴。',
                    '洞穴中传出叮叮当当的打铁声。',
                    '一位身材健壮的矮人站在熔炉前，手持铁锤。',
                    '⚒️「哦？是个活人。这年头的勇者都挺大胆的。」',
                    '「叫我锻造师杰克就行。你是来找屠龙剑的吧？」'
                ],
                choices: [
                    { text: '「是的！请帮我锻造屠龙剑！」', next: 'blacksmith_quest' },
                    { text: '「你怎么知道的？」', next: 'blacksmith_chat' }
                ]
            },
            blacksmith_quest: {
                text: [
                    '杰克哈哈大笑：',
                    '⚒️「直爽，我喜欢！不过屠龙剑的材料不是随便就有的。」',
                    '「你需要帮我击败山顶的火焰巨人，取得它体内的【火焰核心】。」',
                    '「有了火焰核心，我就能把你的剑重新锻造成真正的屠龙剑。」',
                    '「另外，拿着这个——」',
                    '✨ 杰克给了你一把【烈焰圣剑】作为过渡武器！'
                ],
                rewards: { items: ['flame_sword', 'super_potion'] },
                next: 'climb_summit'
            },
            blacksmith_chat: {
                text: [
                    '杰克捋了捋胡子：',
                    '⚒️「小子，我在这山上住了几百年了。」',
                    '「每隔一段时间就有勇者来找屠龙剑。可惜大部分都……算了。」',
                    '「你身上有一股和别人不一样的气质。也许你真的能成功。」',
                    '「总之，想要屠龙剑，你得帮我打败山顶的火焰巨人。」',
                    '「拿着这个吧，你需要一把更好的剑。」',
                    '✨ 杰克给了你一把【烈焰圣剑】和一个【力量护符】！'
                ],
                rewards: { items: ['flame_sword', 'atk_amulet', 'super_potion'] },
                next: 'climb_summit'
            },
            climb_summit: {
                text: [
                    '你带着新武器向山顶进发。',
                    '越接近山顶，温度就越高。',
                    '空气中弥漫着硫磺的气味，火焰在四处跳动。',
                    '在山顶的火山口旁，一个巨大的身影矗立在那里。',
                    '👹 火焰巨人转过头来，炽热的目光注视着你。',
                    '「又一个不自量力的人类！来吧，让我用火焰将你烧成灰烬！」'
                ],
                battle: { enemies: ['fire_giant'] },
                next: 'after_giant'
            },
            after_giant: {
                text: [
                    '你击败了火焰巨人！从它的身体中取出了灼热的火焰核心。',
                    '你回到杰克的洞穴，把火焰核心交给了他。',
                    '⚒️「好东西！让我花点时间……」',
                    '叮叮当当——',
                    '一个小时后——',
                    '⚒️「大功告成！」',
                    '杰克将一把散发着神圣光芒的剑递给你。',
                    '✨ 获得了传说武器——【屠龙剑】！',
                    '这是唯一能够伤害巨龙的神圣之剑！'
                ],
                rewards: { items: ['dragon_slayer', 'dragon_armor'] },
                next: 'chapter3_end'
            },
            chapter3_end: {
                text: [
                    '杰克拍了拍你的肩膀：',
                    '⚒️「去吧，曾俊文。巨龙无敌暴龙战神的巢穴就在火焰山脉的另一端。」',
                    '「小心它的暗黑咆哮，那会削弱你的力量。」',
                    '「还有，当它快死的时候会进入狂暴状态……千万别大意。」',
                    '你向杰克道谢，握紧屠龙剑，向巨龙的巢穴走去。',
                    '最终的战斗……就在前方！'
                ],
                rewards: { items: ['super_potion', 'super_potion', 'mana_potion', 'mana_potion'] },
                next: 'final_start',
                nextChapter: 'final'
            }
        }
    },

    // ========================================
    // 终章：巨龙巢穴
    // ========================================
    final: {
        id: 'final',
        title: '终章 · 命运之战',
        scenes: {
            start: {
                text: [
                    '你来到了巨龙的巢穴。',
                    '巨大的洞穴里堆满了金银财宝和被摧毁的武器残骸。',
                    '空气中弥漫着死亡的气息。',
                    '在洞穴的最深处，一双巨大的金色瞳孔缓缓睁开。',
                    '🐉「呵呵呵……又一个送死的勇者。」',
                    '「你以为你和以前那些废物有什么不同吗？」'
                ],
                choices: [
                    { text: '⚔️「无敌暴龙战神！今天就是你的末日！」', next: 'pre_battle_brave' },
                    { text: '🤔「你为什么要毁灭村庄？」', next: 'pre_battle_question' }
                ]
            },
            pre_battle_brave: {
                text: [
                    '你拔出屠龙剑，剑身上的光芒照亮了整个洞穴。',
                    '🐉 无敌暴龙战神的眼中第一次闪过一丝惊讶：',
                    '「屠龙剑……有意思。看来你确实做了些准备。」',
                    '「但这改变不了什么！我是不朽的巨龙！」',
                    '无敌暴龙战神展开巨大的翅膀，整个洞穴开始震动！',
                    '',
                    '⚔️ 最终决战开始！'
                ],
                rewards: { exp: 30 },
                battle: { enemies: ['dragon_zjw'] },
                next: 'victory'
            },
            pre_battle_question: {
                text: [
                    '无敌暴龙战神沉默了一会儿：',
                    '🐉「为什么？哈哈哈……因为我能。」',
                    '「这个世界太无聊了。你们人类就像蝼蚁一样。」',
                    '「毁灭你们……不过是为了打发时间罢了。」',
                    '你紧握屠龙剑：',
                    '「就因为……打发时间？」',
                    '「你夺走了那么多人的生命……就因为无聊？！」',
                    '你的愤怒化为力量！屠龙剑爆发出前所未有的光芒！',
                    '✨ 愤怒之力让你的攻击力临时提升！',
                    '',
                    '⚔️ 最终决战开始！'
                ],
                rewards: { exp: 30 },
                effect: { buffAtk: 8 },
                battle: { enemies: ['dragon_zjw'] },
                next: 'victory'
            },
            victory: {
                text: [
                    '「不……不可能……我是无敌暴龙战神……我是不朽的……」',
                    '🐉 巨龙无敌暴龙战神发出最后的哀嚎，庞大的身躯缓缓倒下。',
                    '一道光芒从天而降，笼罩了你。',
                    '',
                    '🧝‍♀️ 莉莉安的声音在你耳边响起：',
                    '「恭喜你，曾俊文。你做到了所有人都认为不可能的事。」',
                    '',
                    '你从巨龙巢穴走出，阳光洒在你的脸上。',
                    '远方的天空重新绽放出蔚蓝的色彩。',
                    '黑暗已经被驱散，和平终将重归大地。',
                    '',
                    '🎉 你拯救了世界！',
                    '',
                    '你挥舞着屠龙剑，向着晨风村的方向走去——',
                    '那里，一切都将重新开始。',
                    '',
                    '— THE END —',
                    '',
                    '🏆 恭喜通关！感谢游玩《剑与勇者的魔法世界》！'
                ],
                isEnding: true,
                endingType: 'good'
            }
        }
    }
};

// ============================================================
// 成就定义
// ============================================================
const ACHIEVEMENTS = {
    first_blood: {
        id: 'first_blood',
        name: '初战告捷',
        icon: '⚔️',
        desc: '赢得第一场战斗',
        condition: 'battles_won >= 1'
    },
    dragon_slayer_ach: {
        id: 'dragon_slayer_ach',
        name: '屠龙勇者',
        icon: '🐉',
        desc: '击败邪恶巨龙·无敌暴龙战神',
        condition: 'dragon_defeated'
    },
    no_damage_battle: {
        id: 'no_damage_battle',
        name: '毫发无伤',
        icon: '🛡️',
        desc: '在一场战斗中不受任何伤害',
        condition: 'no_damage'
    },
    level_5: {
        id: 'level_5',
        name: '初露锋芒',
        icon: '⭐',
        desc: '达到5级',
        condition: 'level >= 5'
    },
    level_10: {
        id: 'level_10',
        name: '身经百战',
        icon: '🌟',
        desc: '达到10级',
        condition: 'level >= 10'
    },
    collector: {
        id: 'collector',
        name: '收藏家',
        icon: '🎒',
        desc: '背包中同时拥有10个以上道具',
        condition: 'items >= 10'
    },
    explorer: {
        id: 'explorer',
        name: '探索者',
        icon: '🗺️',
        desc: '做出了所有隐藏选择',
        condition: 'all_hidden_choices'
    },
    one_hit_kill: {
        id: 'one_hit_kill',
        name: '一击必杀',
        icon: '💀',
        desc: '一击击败一个敌人',
        condition: 'one_hit'
    }
};

// ============================================================
// 勇者初始属性
// ============================================================
const HERO_BASE = {
    name: '曾俊文',
    level: 1,
    exp: 0,
    expToNext: 30,
    hp: 100,
    maxHp: 100,
    mp: 30,
    maxMp: 30,
    atk: 10,
    def: 5,
    skills: ['slash', 'heal'],
    weapon: null,
    armor: null,
    accessory: null
};

// 升级经验表
const EXP_TABLE = [0, 30, 70, 120, 180, 260, 360, 480, 620, 800, 1000, 1250, 1550, 1900, 2300];

// 每次升级属性增长
const LEVEL_UP_STATS = {
    maxHp: 12,
    maxMp: 5,
    atk: 3,
    def: 2
};

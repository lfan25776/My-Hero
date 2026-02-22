/**
 * game.js — 游戏引擎核心
 * 场景状态机、战斗系统、背包、存档、成就、粒子特效
 */

// ============================================================
// 游戏状态管理
// ============================================================
const GameState = {
    TITLE: 'title',
    STORY: 'story',
    BATTLE: 'battle',
    INVENTORY: 'inventory',
    GAMEOVER: 'gameover',
    VICTORY: 'victory'
};

class Game {
    constructor() {
        this.state = GameState.TITLE;
        this.hero = null;
        this.currentChapter = null;
        this.currentScene = null;
        this.inventory = [];
        this.achievements = {};
        this.stats = {
            battlesWon: 0,
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            choicesMade: [],
            noDamageBattle: false
        };
        this.battleState = null;
        this.typewriterInterval = null;
        this.particleSystem = new ParticleSystem();

        // DOM 缓存
        this.dom = {};
        this.initDOM();
        this.bindEvents();
    }

    // ----------------------------------------------------------
    // DOM 初始化
    // ----------------------------------------------------------
    initDOM() {
        this.dom = {
            titleScreen: document.getElementById('title-screen'),
            gameScreen: document.getElementById('game-screen'),
            battleScreen: document.getElementById('battle-screen'),
            inventoryScreen: document.getElementById('inventory-screen'),
            gameoverScreen: document.getElementById('gameover-screen'),
            victoryScreen: document.getElementById('victory-screen'),
            // 标题
            startBtn: document.getElementById('start-btn'),
            continueBtn: document.getElementById('continue-btn'),
            // 故事
            chapterTitle: document.getElementById('chapter-title'),
            storyText: document.getElementById('story-text'),
            choicesContainer: document.getElementById('choices-container'),
            // 角色状态
            heroName: document.getElementById('hero-name'),
            heroLevel: document.getElementById('hero-level'),
            hpCurrent: document.getElementById('hp-current'),
            hpMax: document.getElementById('hp-max'),
            hpBar: document.getElementById('hp-bar'),
            mpCurrent: document.getElementById('mp-current'),
            mpMax: document.getElementById('mp-max'),
            mpBar: document.getElementById('mp-bar'),
            expCurrent: document.getElementById('exp-current'),
            expMax: document.getElementById('exp-max'),
            expBar: document.getElementById('exp-bar'),
            heroAtk: document.getElementById('hero-atk'),
            heroDef: document.getElementById('hero-def'),
            // 战斗
            enemyName: document.getElementById('enemy-name'),
            enemyIcon: document.getElementById('enemy-icon'),
            enemyHpBar: document.getElementById('enemy-hp-bar'),
            enemyHpText: document.getElementById('enemy-hp-text'),
            battleLog: document.getElementById('battle-log'),
            battleActions: document.getElementById('battle-actions'),
            skillsPanel: document.getElementById('skills-panel'),
            itemsPanel: document.getElementById('items-panel'),
            // 背包
            inventoryList: document.getElementById('inventory-list'),
            inventoryClose: document.getElementById('inventory-close'),
            // 按钮
            inventoryBtn: document.getElementById('inventory-btn'),
            saveBtn: document.getElementById('save-btn'),
            // 成就弹窗
            achievementPopup: document.getElementById('achievement-popup'),
            achievementText: document.getElementById('achievement-text'),
            // 粒子画布
            particleCanvas: document.getElementById('particle-canvas'),
            // 音效控制
            bgmToggle: document.getElementById('bgm-toggle'),
            // 通关
            victoryStats: document.getElementById('victory-stats'),
            restartBtn: document.getElementById('restart-btn'),
            // 游戏结束
            gameoverRestartBtn: document.getElementById('gameover-restart-btn'),
        };
    }

    // ----------------------------------------------------------
    // 事件绑定
    // ----------------------------------------------------------
    bindEvents() {
        this.dom.startBtn.addEventListener('click', () => this.newGame());
        this.dom.continueBtn.addEventListener('click', () => this.loadGame());
        this.dom.inventoryBtn.addEventListener('click', () => this.toggleInventory());
        this.dom.inventoryClose.addEventListener('click', () => this.toggleInventory());
        this.dom.saveBtn.addEventListener('click', () => {
            this.saveGame();
            this.showNotification('💾 游戏已保存！');
        });
        this.dom.restartBtn.addEventListener('click', () => this.backToTitle());
        this.dom.gameoverRestartBtn.addEventListener('click', () => this.backToTitle());

        // 检查是否有存档
        if (localStorage.getItem('hero_save')) {
            this.dom.continueBtn.style.display = 'block';
        }
    }

    // ----------------------------------------------------------
    // 开始新游戏
    // ----------------------------------------------------------
    newGame() {
        this.hero = JSON.parse(JSON.stringify(HERO_BASE));
        this.inventory = [];
        this.achievements = {};
        this.stats = {
            battlesWon: 0,
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            choicesMade: [],
            noDamageBattle: false
        };
        this.currentChapter = 'prologue';
        this.currentScene = 'start';
        this.switchScreen('game');
        this.enterScene();
    }

    // ----------------------------------------------------------
    // 返回标题
    // ----------------------------------------------------------
    backToTitle() {
        this.switchScreen('title');
        if (localStorage.getItem('hero_save')) {
            this.dom.continueBtn.style.display = 'block';
        }
    }

    // ----------------------------------------------------------
    // 屏幕切换
    // ----------------------------------------------------------
    switchScreen(screen) {
        const screens = ['title', 'game', 'battle', 'inventory', 'gameover', 'victory'];
        screens.forEach(s => {
            const el = this.dom[s + 'Screen'];
            if (el) el.classList.remove('active');
        });
        const target = this.dom[screen + 'Screen'];
        if (target) target.classList.add('active');
        this.state = screen;
    }

    // ----------------------------------------------------------
    // 进入场景
    // ----------------------------------------------------------
    enterScene() {
        const chapter = STORY[this.currentChapter];
        const scene = chapter.scenes[this.currentScene];

        // 更新章节标题
        this.dom.chapterTitle.textContent = chapter.title;

        // 更新角色状态
        this.updateHeroUI();

        // 清空选项
        this.dom.choicesContainer.innerHTML = '';
        this.dom.choicesContainer.style.display = 'none';

        // 处理场景效果
        if (scene.effect) {
            if (scene.effect.damage) {
                this.hero.hp = Math.max(1, this.hero.hp - scene.effect.damage);
                this.updateHeroUI();
            }
            if (scene.effect.buffAtk) {
                this.hero.atk += scene.effect.buffAtk;
                this.updateHeroUI();
            }
        }

        // 处理奖励
        if (scene.rewards) {
            this.giveRewards(scene.rewards);
        }

        // 显示文字（打字机效果）
        this.typewriterDisplay(scene.text, () => {
            // 文字显示完毕后
            if (scene.battle) {
                // 进入战斗
                setTimeout(() => this.startBattle(scene.battle), 800);
            } else if (scene.choices) {
                // 显示选项
                this.showChoices(scene.choices);
            } else if (scene.isEnding) {
                // 游戏结束
                setTimeout(() => this.showVictory(), 1500);
            } else if (scene.next) {
                // 自动跳转
                this.showContinueButton(scene);
            }
        });
    }

    // ----------------------------------------------------------
    // 打字机效果
    // ----------------------------------------------------------
    typewriterDisplay(lines, callback) {
        if (this.typewriterInterval) {
            clearInterval(this.typewriterInterval);
        }

        this.dom.storyText.innerHTML = '';
        let lineIndex = 0;
        let charIndex = 0;
        let currentP = null;
        let isSkipped = false;

        const skipHandler = () => {
            if (!isSkipped) {
                isSkipped = true;
                clearInterval(this.typewriterInterval);
                // 直接显示所有文字
                this.dom.storyText.innerHTML = '';
                lines.forEach(line => {
                    const p = document.createElement('p');
                    p.className = 'story-line';
                    p.textContent = line || '\u00A0';
                    this.dom.storyText.appendChild(p);
                });
                this.dom.storyText.removeEventListener('click', skipHandler);
                if (callback) callback();
            }
        };
        this.dom.storyText.addEventListener('click', skipHandler);

        this.typewriterInterval = setInterval(() => {
            if (lineIndex >= lines.length) {
                clearInterval(this.typewriterInterval);
                this.dom.storyText.removeEventListener('click', skipHandler);
                if (callback) callback();
                return;
            }

            const line = lines[lineIndex];
            if (!currentP) {
                currentP = document.createElement('p');
                currentP.className = 'story-line fade-in';
                this.dom.storyText.appendChild(currentP);
                if (!line || line.trim() === '') {
                    currentP.innerHTML = '&nbsp;';
                    lineIndex++;
                    currentP = null;
                    return;
                }
            }

            if (charIndex < line.length) {
                currentP.textContent += line[charIndex];
                charIndex++;
            } else {
                lineIndex++;
                charIndex = 0;
                currentP = null;
            }

            // 自动滚动
            this.dom.storyText.scrollTop = this.dom.storyText.scrollHeight;
        }, 35);
    }

    // ----------------------------------------------------------
    // 显示选项
    // ----------------------------------------------------------
    showChoices(choices) {
        this.dom.choicesContainer.innerHTML = '';
        this.dom.choicesContainer.style.display = 'flex';

        choices.forEach((choice, i) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn fade-in';
            btn.style.animationDelay = `${i * 0.15}s`;
            btn.textContent = choice.text;
            btn.addEventListener('click', () => {
                this.stats.choicesMade.push(choice.text);
                if (choice.rewards) {
                    this.giveRewards(choice.rewards);
                }
                if (choice.nextChapter) {
                    this.currentChapter = choice.nextChapter;
                    this.currentScene = 'start';
                } else {
                    this.currentScene = choice.next;
                }
                this.enterScene();
            });
            this.dom.choicesContainer.appendChild(btn);
        });
    }

    // ----------------------------------------------------------
    // 显示继续按钮
    // ----------------------------------------------------------
    showContinueButton(scene) {
        this.dom.choicesContainer.innerHTML = '';
        this.dom.choicesContainer.style.display = 'flex';

        const btn = document.createElement('button');
        btn.className = 'choice-btn continue-btn fade-in';
        btn.textContent = '▶ 继续';
        btn.addEventListener('click', () => {
            if (scene.nextChapter) {
                this.currentChapter = scene.nextChapter;
                this.currentScene = 'start';
            } else {
                this.currentScene = scene.next;
            }
            this.enterScene();
        });
        this.dom.choicesContainer.appendChild(btn);
    }

    // ----------------------------------------------------------
    // 给予奖励
    // ----------------------------------------------------------
    giveRewards(rewards) {
        if (rewards.items) {
            rewards.items.forEach(itemId => {
                const item = ITEMS[itemId];
                if (item) {
                    this.inventory.push({ ...item });
                    // 如果是 buff 类道具直接生效
                    if (item.type === 'buff') {
                        this.applyBuff(item);
                        this.showNotification(`${item.icon} ${item.name} 效果生效！`);
                    } else if (item.type === 'skill') {
                        if (item.effect.skill && !this.hero.skills.includes(item.effect.skill)) {
                            this.hero.skills.push(item.effect.skill);
                            this.showNotification(`✨ 习得技能【${SKILLS[item.effect.skill].name}】！`);
                        }
                    } else if (item.type === 'weapon') {
                        // 自动装备更好的武器
                        if (!this.hero.weapon || item.effect.atk > ITEMS[this.hero.weapon]?.effect?.atk) {
                            this.hero.weapon = item.id;
                            this.showNotification(`${item.icon} 装备了【${item.name}】！`);
                        }
                    } else if (item.type === 'armor') {
                        if (!this.hero.armor || item.effect.def > ITEMS[this.hero.armor]?.effect?.def) {
                            this.hero.armor = item.id;
                            this.showNotification(`${item.icon} 装备了【${item.name}】！`);
                        }
                    } else if (item.type === 'accessory') {
                        this.hero.accessory = item.id;
                        this.showNotification(`${item.icon} 装备了【${item.name}】！`);
                    }
                }
            });
            this.checkAchievement('collector');
        }
        if (rewards.exp) {
            this.gainExp(rewards.exp);
        }
    }

    // ----------------------------------------------------------
    // 应用 Buff
    // ----------------------------------------------------------
    applyBuff(item) {
        if (item.effect.maxHp) {
            this.hero.maxHp += item.effect.maxHp;
            this.hero.hp += item.effect.maxHp;
        }
        if (item.effect.atk) this.hero.atk += item.effect.atk;
        if (item.effect.def) this.hero.def += item.effect.def;
        this.updateHeroUI();
    }

    // ----------------------------------------------------------
    // 获取经验
    // ----------------------------------------------------------
    gainExp(amount) {
        this.hero.exp += amount;
        while (this.hero.exp >= this.hero.expToNext) {
            this.hero.exp -= this.hero.expToNext;
            this.hero.level++;
            this.hero.maxHp += LEVEL_UP_STATS.maxHp;
            this.hero.hp = this.hero.maxHp;
            this.hero.maxMp += LEVEL_UP_STATS.maxMp;
            this.hero.mp = this.hero.maxMp;
            this.hero.atk += LEVEL_UP_STATS.atk;
            this.hero.def += LEVEL_UP_STATS.def;
            this.hero.expToNext = EXP_TABLE[this.hero.level] || (this.hero.expToNext + 100);
            this.showNotification(`🎉 升级了！现在是 Lv.${this.hero.level}！`);
            this.checkAchievement('level_5');
            this.checkAchievement('level_10');
        }
        this.updateHeroUI();
    }

    // ----------------------------------------------------------
    // 计算实际属性（含装备）
    // ----------------------------------------------------------
    getHeroAtk() {
        let atk = this.hero.atk;
        if (this.hero.weapon && ITEMS[this.hero.weapon]) {
            atk += ITEMS[this.hero.weapon].effect.atk;
        }
        return atk;
    }

    getHeroDef() {
        let def = this.hero.def;
        if (this.hero.armor && ITEMS[this.hero.armor]) {
            def += ITEMS[this.hero.armor].effect.def;
        }
        return def;
    }

    // ----------------------------------------------------------
    // 更新角色 UI
    // ----------------------------------------------------------
    updateHeroUI() {
        if (!this.hero) return;
        this.dom.heroName.textContent = this.hero.name;
        this.dom.heroLevel.textContent = `Lv.${this.hero.level}`;
        this.dom.hpCurrent.textContent = Math.max(0, this.hero.hp);
        this.dom.hpMax.textContent = this.hero.maxHp;
        this.dom.hpBar.style.width = `${Math.max(0, (this.hero.hp / this.hero.maxHp) * 100)}%`;
        this.dom.mpCurrent.textContent = Math.max(0, this.hero.mp);
        this.dom.mpMax.textContent = this.hero.maxMp;
        this.dom.mpBar.style.width = `${Math.max(0, (this.hero.mp / this.hero.maxMp) * 100)}%`;
        this.dom.expCurrent.textContent = this.hero.exp;
        this.dom.expMax.textContent = this.hero.expToNext;
        this.dom.expBar.style.width = `${(this.hero.exp / this.hero.expToNext) * 100}%`;
        this.dom.heroAtk.textContent = this.getHeroAtk();
        this.dom.heroDef.textContent = this.getHeroDef();

        // 同步战斗界面中的角色状态
        const battleHpBar = document.querySelector('.hero-hp-bar-battle');
        const battleMpBar = document.querySelector('.hero-mp-bar-battle');
        const battleHpText = document.querySelector('.hero-hp-battle');
        const battleMpText = document.querySelector('.hero-mp-battle');
        if (battleHpBar) battleHpBar.style.width = `${Math.max(0, (this.hero.hp / this.hero.maxHp) * 100)}%`;
        if (battleMpBar) battleMpBar.style.width = `${Math.max(0, (this.hero.mp / this.hero.maxMp) * 100)}%`;
        if (battleHpText) battleHpText.textContent = `${Math.max(0, this.hero.hp)}/${this.hero.maxHp}`;
        if (battleMpText) battleMpText.textContent = `${Math.max(0, this.hero.mp)}/${this.hero.maxMp}`;
    }

    // ============================================================
    // 战斗系统
    // ============================================================
    startBattle(battleConfig) {
        const enemyId = battleConfig.enemies[0]; // 简化为一次打一个
        const template = MONSTERS[enemyId];
        if (!template) return;

        this.battleState = {
            enemy: JSON.parse(JSON.stringify(template)),
            enemyQueue: [...battleConfig.enemies.slice(1)],
            turn: 'player',
            hpBeforeBattle: this.hero.hp,
            debuffs: { player: [], enemy: [] },
            currentPhase: 0
        };

        this.switchScreen('battle');
        this.updateBattleUI();
        this.dom.battleLog.innerHTML = '';
        this.addBattleLog(`⚔️ ${this.battleState.enemy.name} 出现了！`);

        if (this.battleState.enemy.isBoss && this.battleState.enemy.phases) {
            const phase = this.battleState.enemy.phases[0];
            this.addBattleLog(`🔥 ${phase.desc}`);
        }

        this.showBattleActions();
    }

    // ----------------------------------------------------------
    // 更新战斗 UI
    // ----------------------------------------------------------
    updateBattleUI() {
        const e = this.battleState.enemy;
        this.dom.enemyName.textContent = e.name;
        this.dom.enemyIcon.textContent = e.icon;
        const hpPercent = Math.max(0, (e.hp / e.maxHp) * 100);
        this.dom.enemyHpBar.style.width = `${hpPercent}%`;
        if (hpPercent < 25) {
            this.dom.enemyHpBar.className = 'bar-fill hp critical';
        } else if (hpPercent < 50) {
            this.dom.enemyHpBar.className = 'bar-fill hp low';
        } else {
            this.dom.enemyHpBar.className = 'bar-fill hp';
        }
        this.dom.enemyHpText.textContent = `${Math.max(0, e.hp)} / ${e.maxHp}`;
        this.updateHeroUI();
    }

    // ----------------------------------------------------------
    // 显示战斗操作
    // ----------------------------------------------------------
    showBattleActions() {
        this.dom.battleActions.innerHTML = '';
        this.dom.skillsPanel.innerHTML = '';
        this.dom.itemsPanel.innerHTML = '';
        this.dom.skillsPanel.style.display = 'none';
        this.dom.itemsPanel.style.display = 'none';

        const actions = [
            { text: '⚔️ 攻击', action: () => this.playerAttack() },
            { text: '🛡️ 防御', action: () => this.playerDefend() },
            { text: '✨ 技能', action: () => this.showSkills() },
            { text: '🧪 道具', action: () => this.showBattleItems() }
        ];

        actions.forEach(a => {
            const btn = document.createElement('button');
            btn.className = 'battle-action-btn';
            btn.textContent = a.text;
            btn.addEventListener('click', a.action);
            this.dom.battleActions.appendChild(btn);
        });
    }

    // ----------------------------------------------------------
    // 玩家攻击
    // ----------------------------------------------------------
    playerAttack() {
        const atk = this.getHeroAtk();
        const def = this.battleState.enemy.def + this.getDebuffValue('enemy', 'def');
        let damage = Math.max(1, atk - def + Math.floor(Math.random() * 5));
        this.battleState.enemy.hp -= damage;
        this.stats.totalDamageDealt += damage;
        this.addBattleLog(`⚔️ 你发起攻击！造成 ${damage} 点伤害！`);
        this.showDamageNumber(damage, 'enemy');
        this.shakeScreen();

        // 检查一击必杀
        if (this.battleState.enemy.hp <= 0 && damage >= MONSTERS[this.battleState.enemy.id]?.maxHp) {
            this.checkAchievement('one_hit_kill');
        }

        this.checkBattleEnd();
    }

    // ----------------------------------------------------------
    // 玩家防御
    // ----------------------------------------------------------
    playerDefend() {
        this.battleState.defending = true;
        this.addBattleLog('🛡️ 你进入防御姿势！受到的伤害将减半。');
        this.enemyTurn();
    }

    // ----------------------------------------------------------
    // 显示技能
    // ----------------------------------------------------------
    showSkills() {
        this.dom.skillsPanel.innerHTML = '';
        this.dom.skillsPanel.style.display = 'flex';
        this.dom.itemsPanel.style.display = 'none';

        this.hero.skills.forEach(skillId => {
            const skill = SKILLS[skillId];
            if (!skill) return;
            const btn = document.createElement('button');
            btn.className = 'skill-btn';
            const canUse = this.hero.mp >= skill.mpCost;
            btn.innerHTML = `${skill.icon} ${skill.name} <small>(MP:${skill.mpCost})</small>`;
            btn.disabled = !canUse;
            if (!canUse) btn.classList.add('disabled');
            btn.addEventListener('click', () => this.useSkill(skill));
            this.dom.skillsPanel.appendChild(btn);
        });

        // 返回按钮
        const backBtn = document.createElement('button');
        backBtn.className = 'skill-btn back-btn';
        backBtn.textContent = '← 返回';
        backBtn.addEventListener('click', () => {
            this.dom.skillsPanel.style.display = 'none';
        });
        this.dom.skillsPanel.appendChild(backBtn);
    }

    // ----------------------------------------------------------
    // 使用技能
    // ----------------------------------------------------------
    useSkill(skill) {
        this.hero.mp -= skill.mpCost;

        if (skill.type === 'physical') {
            const atk = this.getHeroAtk();
            const def = this.battleState.enemy.def + this.getDebuffValue('enemy', 'def');
            let damage = Math.max(1, Math.floor((atk - def) * skill.multiplier) + Math.floor(Math.random() * 5));
            this.battleState.enemy.hp -= damage;
            this.stats.totalDamageDealt += damage;
            this.addBattleLog(`${skill.icon} 使用【${skill.name}】！造成 ${damage} 点伤害！`);
            this.showDamageNumber(damage, 'enemy');
            this.shakeScreen();
            this.particleSystem.emit('slash', this.dom.battleScreen);
        } else if (skill.type === 'magic') {
            let damage = skill.power + Math.floor(Math.random() * 8);
            this.battleState.enemy.hp -= damage;
            this.stats.totalDamageDealt += damage;
            this.addBattleLog(`${skill.icon} 使用【${skill.name}】！造成 ${damage} 点魔法伤害！`);
            this.showDamageNumber(damage, 'enemy');
            this.particleSystem.emit('magic', this.dom.battleScreen);
            if (skill.debuff) {
                this.battleState.debuffs.enemy.push({ ...skill.debuff, remaining: skill.debuff.turns });
                this.addBattleLog(`💫 ${this.battleState.enemy.name} 的属性被降低了！`);
            }
        } else if (skill.type === 'heal') {
            const healAmount = skill.power;
            this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + healAmount);
            this.addBattleLog(`${skill.icon} 使用【${skill.name}】！恢复 ${healAmount} 点生命！`);
            this.particleSystem.emit('heal', this.dom.battleScreen);
        }

        this.dom.skillsPanel.style.display = 'none';
        this.checkBattleEnd();
    }

    // ----------------------------------------------------------
    // 显示战斗道具
    // ----------------------------------------------------------
    showBattleItems() {
        this.dom.itemsPanel.innerHTML = '';
        this.dom.itemsPanel.style.display = 'flex';
        this.dom.skillsPanel.style.display = 'none';

        const consumables = this.inventory.filter(i => i.type === 'consumable');
        if (consumables.length === 0) {
            const p = document.createElement('p');
            p.textContent = '没有可用的道具';
            p.style.color = '#888';
            this.dom.itemsPanel.appendChild(p);
        } else {
            // 合并相同道具
            const grouped = {};
            consumables.forEach(item => {
                if (!grouped[item.id]) {
                    grouped[item.id] = { ...item, count: 0 };
                }
                grouped[item.id].count++;
            });

            Object.values(grouped).forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'skill-btn';
                btn.innerHTML = `${item.icon} ${item.name} ×${item.count} <small>(${item.desc})</small>`;
                btn.addEventListener('click', () => this.useBattleItem(item));
                this.dom.itemsPanel.appendChild(btn);
            });
        }

        const backBtn = document.createElement('button');
        backBtn.className = 'skill-btn back-btn';
        backBtn.textContent = '← 返回';
        backBtn.addEventListener('click', () => {
            this.dom.itemsPanel.style.display = 'none';
        });
        this.dom.itemsPanel.appendChild(backBtn);
    }

    // ----------------------------------------------------------
    // 使用战斗道具
    // ----------------------------------------------------------
    useBattleItem(item) {
        // 从背包移除一个
        const idx = this.inventory.findIndex(i => i.id === item.id);
        if (idx >= 0) {
            this.inventory.splice(idx, 1);
        }

        if (item.effect.hp) {
            const before = this.hero.hp;
            this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + item.effect.hp);
            const healed = this.hero.hp - before;
            this.addBattleLog(`${item.icon} 使用了【${item.name}】！恢复 ${healed} 点生命！`);
        }
        if (item.effect.mp) {
            const before = this.hero.mp;
            this.hero.mp = Math.min(this.hero.maxMp, this.hero.mp + item.effect.mp);
            const restored = this.hero.mp - before;
            this.addBattleLog(`${item.icon} 使用了【${item.name}】！恢复 ${restored} 点魔力！`);
        }

        this.dom.itemsPanel.style.display = 'none';
        this.enemyTurn();
    }

    // ----------------------------------------------------------
    // 敌人回合
    // ----------------------------------------------------------
    enemyTurn() {
        const e = this.battleState.enemy;

        // 检查Boss 阶段转换
        if (e.phases) {
            const hpPercent = e.hp / e.maxHp;
            for (let i = e.phases.length - 1; i >= 0; i--) {
                if (hpPercent <= e.phases[i].hpPercent && this.battleState.currentPhase < i) {
                    this.battleState.currentPhase = i;
                    const phase = e.phases[i];
                    this.addBattleLog(`\n🔥 ${phase.name}！`);
                    this.addBattleLog(phase.desc);
                    if (phase.atkBoost) e.atk += phase.atkBoost;
                    if (phase.defBoost) e.def += phase.defBoost;
                    this.shakeScreen();
                    break;
                }
            }
        }

        // 处理 debuff
        this.processDebuffs();

        // 敌人选择行动
        setTimeout(() => {
            let action = 'attack';
            if (e.skills && e.skills.length > 0 && Math.random() < 0.4) {
                action = 'skill';
            }

            if (action === 'skill') {
                const skillId = e.skills[Math.floor(Math.random() * e.skills.length)];
                const skill = SKILLS[skillId];
                if (skill) {
                    this.enemyUseSkill(skill);
                } else {
                    this.enemyBasicAttack();
                }
            } else {
                this.enemyBasicAttack();
            }
        }, 600);
    }

    // ----------------------------------------------------------
    // 敌人普攻
    // ----------------------------------------------------------
    enemyBasicAttack() {
        const e = this.battleState.enemy;
        const atk = e.atk + this.getDebuffValue('player', 'atk_reduce');
        const def = this.getHeroDef();
        let damage = Math.max(1, atk - def + Math.floor(Math.random() * 3));

        if (this.battleState.defending) {
            damage = Math.floor(damage / 2);
            this.battleState.defending = false;
        }

        // 抗火检测
        if (this.hero.accessory && ITEMS[this.hero.accessory]?.effect?.fireResist) {
            if (e.id.includes('fire') || e.id.includes('dragon')) {
                damage = Math.floor(damage * (1 - ITEMS[this.hero.accessory].effect.fireResist));
            }
        }

        this.hero.hp -= damage;
        this.stats.totalDamageTaken += damage;
        this.addBattleLog(`👹 ${e.name} 发起攻击！你受到 ${damage} 点伤害！`);
        this.showDamageNumber(damage, 'player');
        this.shakeScreen();

        this.checkBattleEnd();
    }

    // ----------------------------------------------------------
    // 敌人使用技能
    // ----------------------------------------------------------
    enemyUseSkill(skill) {
        const e = this.battleState.enemy;

        if (skill.type === 'physical') {
            const def = this.getHeroDef();
            let damage = Math.max(1, Math.floor(e.atk * skill.multiplier) - def + Math.floor(Math.random() * 5));
            if (this.battleState.defending) {
                damage = Math.floor(damage / 2);
                this.battleState.defending = false;
            }
            this.hero.hp -= damage;
            this.stats.totalDamageTaken += damage;
            this.addBattleLog(`${skill.icon} ${e.name} 使用了【${skill.name}】！你受到 ${damage} 点伤害！`);
            this.showDamageNumber(damage, 'player');
        } else if (skill.type === 'magic') {
            let damage = skill.power + Math.floor(Math.random() * 8);
            if (this.battleState.defending) {
                damage = Math.floor(damage / 2);
                this.battleState.defending = false;
            }
            // 抗火检测
            if (this.hero.accessory && ITEMS[this.hero.accessory]?.effect?.fireResist) {
                damage = Math.floor(damage * (1 - ITEMS[this.hero.accessory].effect.fireResist));
            }
            this.hero.hp -= damage;
            this.stats.totalDamageTaken += damage;
            this.addBattleLog(`${skill.icon} ${e.name} 使用了【${skill.name}】！你受到 ${damage} 点魔法伤害！`);
            this.showDamageNumber(damage, 'player');
            if (skill.debuff) {
                this.battleState.debuffs.player.push({ ...skill.debuff, remaining: skill.debuff.turns });
                this.addBattleLog(`💫 你的属性被降低了！`);
            }
        }

        this.shakeScreen();
        this.checkBattleEnd();
    }

    // ----------------------------------------------------------
    // 获取 debuff 数值
    // ----------------------------------------------------------
    getDebuffValue(target, stat) {
        let total = 0;
        this.battleState.debuffs[target]?.forEach(d => {
            if (d[stat]) total += d[stat];
        });
        return total;
    }

    // ----------------------------------------------------------
    // 处理 debuff 回合
    // ----------------------------------------------------------
    processDebuffs() {
        ['player', 'enemy'].forEach(target => {
            this.battleState.debuffs[target] = this.battleState.debuffs[target].filter(d => {
                d.remaining--;
                return d.remaining > 0;
            });
        });
    }

    // ----------------------------------------------------------
    // 检查战斗结束
    // ----------------------------------------------------------
    checkBattleEnd() {
        this.updateBattleUI();

        if (this.battleState.enemy.hp <= 0) {
            // 敌人被击败
            const e = this.battleState.enemy;
            this.addBattleLog(`\n🎉 ${e.name} 被击败了！`);

            // 经验和金币
            this.addBattleLog(`获得 ${e.exp} 经验值！`);
            this.gainExp(e.exp);

            // 掉落物
            if (e.dropItems) {
                e.dropItems.forEach(drop => {
                    if (Math.random() < drop.chance) {
                        const item = ITEMS[drop.id];
                        if (item) {
                            this.inventory.push({ ...item });
                            this.addBattleLog(`💎 获得了【${item.name}】！`);
                        }
                    }
                });
            }

            this.stats.battlesWon++;
            this.checkAchievement('first_blood');

            // 检查无伤
            if (this.hero.hp >= this.battleState.hpBeforeBattle) {
                this.checkAchievement('no_damage_battle');
            }

            // 检查巨龙
            if (e.id === 'dragon_zjw') {
                this.checkAchievement('dragon_slayer_ach');
            }

            // 检查是否有后续敌人
            if (this.battleState.enemyQueue.length > 0) {
                const nextEnemyId = this.battleState.enemyQueue.shift();
                setTimeout(() => {
                    const template = MONSTERS[nextEnemyId];
                    this.battleState.enemy = JSON.parse(JSON.stringify(template));
                    this.battleState.debuffs = { player: [], enemy: [] };
                    this.updateBattleUI();
                    this.addBattleLog(`\n⚔️ ${this.battleState.enemy.name} 出现了！`);
                    this.showBattleActions();
                }, 1500);
                return;
            }

            // 战斗结束，返回故事
            setTimeout(() => {
                this.switchScreen('game');
                // 自动保存
                this.saveGame();
                // 前进到下一个场景
                const chapter = STORY[this.currentChapter];
                const scene = chapter.scenes[this.currentScene];
                if (scene.next) {
                    if (scene.nextChapter) {
                        this.currentChapter = scene.nextChapter;
                        this.currentScene = 'start';
                    } else {
                        this.currentScene = scene.next;
                    }
                    this.enterScene();
                }
            }, 2000);
            return;
        }

        if (this.hero.hp <= 0) {
            // 玩家被击败
            this.addBattleLog(`\n💀 你被击败了……`);
            setTimeout(() => {
                this.switchScreen('gameover');
            }, 1500);
            return;
        }

        // 战斗继续 - 如果是玩家回合结束，进入敌人回合
        if (this.battleState.turn === 'player') {
            this.battleState.turn = 'enemy';
            this.enemyTurn();
        } else {
            this.battleState.turn = 'player';
            this.showBattleActions();
        }
    }

    // ----------------------------------------------------------
    // 伤害数字动画
    // ----------------------------------------------------------
    showDamageNumber(damage, target) {
        const container = target === 'enemy'
            ? document.querySelector('.enemy-display')
            : document.querySelector('.battle-hero-status');

        if (!container) return;

        const dmgEl = document.createElement('div');
        dmgEl.className = 'damage-number';
        dmgEl.textContent = `-${damage}`;
        dmgEl.style.left = `${50 + (Math.random() * 30 - 15)}%`;
        container.appendChild(dmgEl);

        setTimeout(() => dmgEl.remove(), 1000);
    }

    // ----------------------------------------------------------
    // 屏幕震动
    // ----------------------------------------------------------
    shakeScreen() {
        const screen = this.dom.battleScreen;
        screen.classList.add('shake');
        setTimeout(() => screen.classList.remove('shake'), 300);
    }

    // ----------------------------------------------------------
    // 战斗日志
    // ----------------------------------------------------------
    addBattleLog(text) {
        const p = document.createElement('p');
        p.className = 'log-line fade-in';
        p.textContent = text;
        this.dom.battleLog.appendChild(p);
        this.dom.battleLog.scrollTop = this.dom.battleLog.scrollHeight;
    }

    // ============================================================
    // 背包系统
    // ============================================================
    toggleInventory() {
        if (this.state === 'battle') return;
        const screen = this.dom.inventoryScreen;
        const isOpen = screen.classList.contains('active');

        if (isOpen) {
            screen.classList.remove('active');
        } else {
            this.renderInventory();
            screen.classList.add('active');
        }
    }

    renderInventory() {
        const list = this.dom.inventoryList;
        list.innerHTML = '';

        // 装备信息
        const equipSection = document.createElement('div');
        equipSection.className = 'equip-section';
        equipSection.innerHTML = `
      <h3>🗡️ 装备</h3>
      <p>武器: ${this.hero.weapon ? ITEMS[this.hero.weapon].icon + ' ' + ITEMS[this.hero.weapon].name : '无'}</p>
      <p>护甲: ${this.hero.armor ? ITEMS[this.hero.armor].icon + ' ' + ITEMS[this.hero.armor].name : '无'}</p>
      <p>饰品: ${this.hero.accessory ? ITEMS[this.hero.accessory].icon + ' ' + ITEMS[this.hero.accessory].name : '无'}</p>
    `;
        list.appendChild(equipSection);

        // 道具列表
        const itemSection = document.createElement('div');
        itemSection.className = 'item-section';
        itemSection.innerHTML = '<h3>🎒 道具</h3>';

        // 合并同类
        const grouped = {};
        this.inventory.filter(i => i.type === 'consumable').forEach(item => {
            if (!grouped[item.id]) grouped[item.id] = { ...item, count: 0 };
            grouped[item.id].count++;
        });

        if (Object.keys(grouped).length === 0) {
            const p = document.createElement('p');
            p.textContent = '背包空空如也';
            p.style.color = '#666';
            itemSection.appendChild(p);
        } else {
            Object.values(grouped).forEach(item => {
                const div = document.createElement('div');
                div.className = 'inventory-item';
                div.innerHTML = `
          <span class="item-info">${item.icon} ${item.name} ×${item.count}</span>
          <span class="item-desc">${item.desc}</span>
        `;

                // 非战斗时可以使用消耗品
                if (this.state !== 'battle') {
                    const useBtn = document.createElement('button');
                    useBtn.className = 'use-item-btn';
                    useBtn.textContent = '使用';
                    useBtn.addEventListener('click', () => {
                        const idx = this.inventory.findIndex(i => i.id === item.id);
                        if (idx >= 0) {
                            this.inventory.splice(idx, 1);
                            if (item.effect.hp) {
                                this.hero.hp = Math.min(this.hero.maxHp, this.hero.hp + item.effect.hp);
                                this.showNotification(`${item.icon} 恢复了 ${item.effect.hp} 点生命！`);
                            }
                            if (item.effect.mp) {
                                this.hero.mp = Math.min(this.hero.maxMp, this.hero.mp + item.effect.mp);
                                this.showNotification(`${item.icon} 恢复了 ${item.effect.mp} 点魔力！`);
                            }
                            this.updateHeroUI();
                            this.renderInventory();
                        }
                    });
                    div.appendChild(useBtn);
                }
                itemSection.appendChild(div);
            });
        }
        list.appendChild(itemSection);

        // 成就
        const achSection = document.createElement('div');
        achSection.className = 'achievement-section';
        achSection.innerHTML = '<h3>🏆 成就</h3>';
        Object.values(ACHIEVEMENTS).forEach(ach => {
            const div = document.createElement('div');
            div.className = 'achievement-item' + (this.achievements[ach.id] ? ' unlocked' : '');
            div.innerHTML = `
        <span class="ach-icon">${ach.icon}</span>
        <span class="ach-name">${ach.name}</span>
        <span class="ach-desc">${this.achievements[ach.id] ? ach.desc : '???'}</span>
      `;
            achSection.appendChild(div);
        });
        list.appendChild(achSection);
    }

    // ============================================================
    // 成就系统
    // ============================================================
    checkAchievement(type) {
        let unlocked = null;

        switch (type) {
            case 'first_blood':
                if (!this.achievements['first_blood'] && this.stats.battlesWon >= 1) {
                    unlocked = ACHIEVEMENTS['first_blood'];
                }
                break;
            case 'dragon_slayer_ach':
                if (!this.achievements['dragon_slayer_ach']) {
                    unlocked = ACHIEVEMENTS['dragon_slayer_ach'];
                }
                break;
            case 'no_damage_battle':
                if (!this.achievements['no_damage_battle']) {
                    unlocked = ACHIEVEMENTS['no_damage_battle'];
                }
                break;
            case 'level_5':
                if (!this.achievements['level_5'] && this.hero.level >= 5) {
                    unlocked = ACHIEVEMENTS['level_5'];
                }
                break;
            case 'level_10':
                if (!this.achievements['level_10'] && this.hero.level >= 10) {
                    unlocked = ACHIEVEMENTS['level_10'];
                }
                break;
            case 'collector':
                if (!this.achievements['collector'] && this.inventory.length >= 10) {
                    unlocked = ACHIEVEMENTS['collector'];
                }
                break;
            case 'one_hit_kill':
                if (!this.achievements['one_hit_kill']) {
                    unlocked = ACHIEVEMENTS['one_hit_kill'];
                }
                break;
        }

        if (unlocked) {
            this.achievements[unlocked.id] = true;
            this.showAchievementPopup(unlocked);
        }
    }

    showAchievementPopup(achievement) {
        this.dom.achievementText.textContent = `${achievement.icon} ${achievement.name} — ${achievement.desc}`;
        this.dom.achievementPopup.classList.add('show');
        setTimeout(() => {
            this.dom.achievementPopup.classList.remove('show');
        }, 3000);
    }

    // ============================================================
    // 存档系统
    // ============================================================
    saveGame() {
        const saveData = {
            hero: this.hero,
            inventory: this.inventory,
            currentChapter: this.currentChapter,
            currentScene: this.currentScene,
            achievements: this.achievements,
            stats: this.stats,
            timestamp: Date.now()
        };
        localStorage.setItem('hero_save', JSON.stringify(saveData));
    }

    loadGame() {
        const data = localStorage.getItem('hero_save');
        if (!data) return;

        try {
            const save = JSON.parse(data);
            this.hero = save.hero;
            this.inventory = save.inventory;
            this.currentChapter = save.currentChapter;
            this.currentScene = save.currentScene;
            this.achievements = save.achievements || {};
            this.stats = save.stats || { battlesWon: 0, totalDamageDealt: 0, totalDamageTaken: 0, choicesMade: [] };
            this.switchScreen('game');
            this.enterScene();
            this.showNotification('📂 读取存档成功！');
        } catch (e) {
            console.error('加载存档失败:', e);
            this.showNotification('❌ 存档损坏');
        }
    }

    // ============================================================
    // 通关画面
    // ============================================================
    showVictory() {
        this.switchScreen('victory');
        this.dom.victoryStats.innerHTML = `
      <p>🗡️ 最终等级: Lv.${this.hero.level}</p>
      <p>⚔️ 战斗胜利: ${this.stats.battlesWon} 次</p>
      <p>💥 总伤害输出: ${this.stats.totalDamageDealt}</p>
      <p>💔 总伤害承受: ${this.stats.totalDamageTaken}</p>
      <p>🏆 解锁成就: ${Object.keys(this.achievements).length} / ${Object.keys(ACHIEVEMENTS).length}</p>
    `;
        // 清除存档
        localStorage.removeItem('hero_save');
        // 放烟花！
        this.particleSystem.emitFireworks(this.dom.victoryScreen);
    }

    // ============================================================
    // 通知系统
    // ============================================================
    showNotification(text) {
        const el = document.createElement('div');
        el.className = 'game-notification fade-in';
        el.textContent = text;
        document.body.appendChild(el);
        setTimeout(() => {
            el.classList.add('fade-out');
            setTimeout(() => el.remove(), 500);
        }, 2500);
    }
}

// ============================================================
// 粒子系统
// ============================================================
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(type, container) {
        const count = type === 'heal' ? 8 : 12;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = `particle particle-${type}`;
            p.style.left = `${30 + Math.random() * 40}%`;
            p.style.top = `${20 + Math.random() * 40}%`;
            p.style.animationDelay = `${Math.random() * 0.3}s`;
            container.appendChild(p);
            setTimeout(() => p.remove(), 1200);
        }
    }

    emitFireworks(container) {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#A78BFA', '#F472B6', '#34D399'];
        const emit = () => {
            for (let i = 0; i < 20; i++) {
                const p = document.createElement('div');
                p.className = 'firework-particle';
                p.style.left = `${10 + Math.random() * 80}%`;
                p.style.top = `${10 + Math.random() * 80}%`;
                p.style.background = colors[Math.floor(Math.random() * colors.length)];
                p.style.animationDelay = `${Math.random() * 0.5}s`;
                container.appendChild(p);
                setTimeout(() => p.remove(), 1500);
            }
        };
        emit();
        const interval = setInterval(emit, 1200);
        setTimeout(() => clearInterval(interval), 8000);
    }
}

// ============================================================
// 启动游戏
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});

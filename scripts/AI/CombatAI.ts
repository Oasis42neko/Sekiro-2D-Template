// CombatAI.ts - 敌人战斗决策
import { _decorator, Component } from 'cc';
const { ccclass } = _decorator;
import { AIConfig } from './EnemyAIState';
import { HatredTarget } from './VisionSystem';
import { AttackPhase, DefensePhase } from '../Core/AttackPhase';

export enum CombatDecision {
    ATTACK = 'attack',
    DEFEND = 'defend',
    DODGE = 'dodge',
    COUNTER = 'counter'
}

@ccclass('CombatAI')
export class CombatAI extends Component {
    private lastAttackTime: number = 0;
    private canAttack: boolean = true;
    private attackComboCount: number = 0;
    private readonly MAX_COMBO = 3;       // 连招最多3段

    /**
     * 做出战斗决策
     */
    makeCombatDecision(
        config: AIConfig,
        target: HatredTarget,
        playerPhase: AttackPhase | DefensePhase | null
    ): CombatDecision {
        const now = Date.now() / 1000;
        const timeSinceLastAttack = now - this.lastAttackTime;

        // 1. 检查攻击冷却
        if (timeSinceLastAttack < config.attackCooldown) {
            return CombatDecision.DEFEND;
        }

        // 2. 检测玩家是���在攻击（出刀阶段）
        if (playerPhase === AttackPhase.EXECUTION) {
            const defenseRoll = Math.random();
            if (defenseRoll < config.defenseProbability) {
                return CombatDecision.DEFEND;
            }
        }

        // 3. 随机选择攻击或防御
        const actionRoll = Math.random();
        if (actionRoll < 0.6) {
            return CombatDecision.ATTACK;
        } else {
            return CombatDecision.DEFEND;
        }
    }

    /**
     * 记录攻击时间
     */
    recordAttack() {
        this.lastAttackTime = Date.now() / 1000;
        this.attackComboCount++;
    }

    /**
     * 检查是否是连招的最后一下（会弹开）
     */
    isComboFinisher(): boolean {
        return this.attackComboCount >= this.MAX_COMBO;
    }

    /**
     * 重置连招
     */
    resetCombo() {
        this.attackComboCount = 0;
    }

    /**
     * 获取当前连招数
     */
    getComboCount(): number {
        return this.attackComboCount;
    }

    /**
     * 检查攻击冷却是否完成
     */
    isAttackReady(config: AIConfig): boolean {
        const timeSinceLastAttack = (Date.now() / 1000) - this.lastAttackTime;
        return timeSinceLastAttack >= config.attackCooldown;
    }
}

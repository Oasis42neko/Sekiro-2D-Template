// ParryBlockSystem.ts - 弹反与格挡的判定逻辑
import { _decorator, Component, Node, Vec3 } from 'cc';
const { ccclass } = _decorator;
import { AttackPhase, DefensePhase } from './AttackPhase';
import { DamageResult } from './StanceSystem';

export enum InteractionType {
    PARRY = 'parry',           // 弹反（抬刀 + 出刀）
    BLOCK = 'block',           // 格挡（格挡 + 出刀）
    AVOID = 'avoid',           // 躲避（出刀打空）
    NORMAL_HIT = 'normalHit'   // 普通打中
}

export interface InteractionResult {
    type: InteractionType;
    attacker: Node;
    defender: Node;
    parryDuration: number;  // 弹反持续时间（30帧）
    damage: DamageResult;
}

@ccclass('ParryBlockSystem')
export class ParryBlockSystem extends Component {
    // 特效常量
    private readonly PARRY_EFFECT_NAME = 'parryEffect';      // 大火花
    private readonly BLOCK_EFFECT_NAME = 'blockEffect';      // 小火花
    private readonly PARRY_DURATION_FRAMES = 30;             // 弹反时长（帧）
    private readonly PARRY_DURATION_SEC = 30 / 60;           // 转换为秒

    /**
     * 检查弹反/格挡条件
     * 
     * @param attackerPhase 攻击者的攻击阶段
     * @param defenderPhase 防御者的防御阶段
     * @returns 相互作用类型
     */
    checkInteraction(
        attackerPhase: AttackPhase,
        defenderPhase: DefensePhase
    ): InteractionType {
        // 抬刀 + 出刀 = 弹反
        if (defenderPhase === DefensePhase.RAISING &&
            attackerPhase === AttackPhase.EXECUTION) {
            return InteractionType.PARRY;
        }

        // 格挡 + 出刀 = 格挡
        if (defenderPhase === DefensePhase.GUARDING &&
            attackerPhase === AttackPhase.EXECUTION) {
            return InteractionType.BLOCK;
        }

        // 其他情况为躲避或普通打中
        return InteractionType.AVOID;
    }

    /**
     * 处理弹反结果
     * 
     * @param attacker 攻击者
     * @param defender 防御者
     * @returns 弹反结果
     */
    processParry(attacker: Node, defender: Node): InteractionResult {
        console.log('✨ PARRY TRIGGERED!');

        // 获取双方的架势条系统
        const attackerStance = attacker.getComponent('StanceSystem');
        const defenderStance = defender.getComponent('StanceSystem');

        // 防御者不受伤害
        const defenderResult = defenderStance?.takeDamage(0, 'parry') || {
            actualDamage: 0,
            stanceGrowth: 5,
            isDead: false,
            isBreak: false
        };

        // 攻击者架势条略微增长（少于格挡）
        const attackerResult = attackerStance?.takeDamage(0, 'parry') || {
            actualDamage: 0,
            stanceGrowth: 5,
            isDead: false,
            isBreak: false
        };

        // 播放弹反特效
        this.playParryEffect(defender.worldPosition);

        return {
            type: InteractionType.PARRY,
            attacker,
            defender,
            parryDuration: this.PARRY_DURATION_SEC,
            damage: defenderResult
        };
    }

    /**
     * 处理格挡结果
     */
    processBlock(
        attacker: Node,
        defender: Node,
        baseDamage: number
    ): InteractionResult {
        console.log('🛡️ BLOCK TRIGGERED!');

        // 获取防御者的架势条系统
        const defenderStance = defender.getComponent('StanceSystem');

        // 防御者受减伤
        const result = defenderStance?.takeDamage(baseDamage, 'block') || {
            actualDamage: Math.ceil(baseDamage * 0.6),
            stanceGrowth: 15,
            isDead: false,
            isBreak: false
        };

        // 播放格挡特效（小火花）
        this.playBlockEffect(defender.worldPosition);

        return {
            type: InteractionType.BLOCK,
            attacker,
            defender,
            parryDuration: 0,
            damage: result
        };
    }

    /**
     * 检查防御抬刀是否能连续执行
     * 
     * 规则：抬刀不能连续执行，必须穿插格挡或其他动作
     * 连击防守键等效于长按防守键
     */
    canExecuteRaisingPhase(lastPhase: DefensePhase | null): boolean {
        // 如果上一个阶段就是抬刀，则不能继续抬刀
        if (lastPhase === DefensePhase.RAISING) {
            console.log('⚠️ Cannot consecutive raising phase');
            return false;
        }
        return true;
    }

    // ────────────── 特效系统 ──────────────

    private playParryEffect(position: Vec3) {
        console.log('✨ Playing parry effect at', position);
        // 生成大火花特效
        // 可以使用粒子系统或预制体生成
    }

    private playBlockEffect(position: Vec3) {
        console.log('💫 Playing block effect at', position);
        // 生成小火花特效
    }
}

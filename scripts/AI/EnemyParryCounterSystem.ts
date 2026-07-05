// EnemyParryCounterSystem.ts - 敌人的防御反击
import { _decorator, Component, Node, Vec3 } from 'cc';
const { ccclass } = _decorator;

export interface CounterAttack {
    animationName: string;
    damage: number;
    knockbackForce: Vec3;
    hardstunDuration: number;  // 给玩家的硬直时间
}

@ccclass('EnemyParryCounterSystem')
export class EnemyParryCounterSystem extends Component {
    // 防御后的反击招式库
    private guardCounterAttacks: CounterAttack[] = [];
    
    // 弹开后的反击招式库
    private knockbackCounterAttacks: CounterAttack[] = [];

    onLoad() {
        this.initializeCounterAttacks();
    }

    /**
     * 初始化反击招式
     */
    private initializeCounterAttacks() {
        // 格挡后的反击（较弱）
        this.guardCounterAttacks = [
            {
                animationName: 'counter_slash_1',
                damage: 15,
                knockbackForce: new Vec3(200, 50, 0),
                hardstunDuration: 0.3
            },
            {
                animationName: 'counter_slash_2',
                damage: 18,
                knockbackForce: new Vec3(250, 80, 0),
                hardstunDuration: 0.4
            }
        ];

        // 弹开后的反击（更强）
        this.knockbackCounterAttacks = [
            {
                animationName: 'counter_heavy_slash',
                damage: 25,
                knockbackForce: new Vec3(350, 150, 0),
                hardstunDuration: 0.6
            },
            {
                animationName: 'counter_spin_attack',
                damage: 28,
                knockbackForce: new Vec3(400, 100, 0),
                hardstunDuration: 0.7
            }
        ];
    }

    /**
     * 获取防御后的反击招式
     */
    getGuardCounter(counterChance: number): CounterAttack | null {
        if (Math.random() > counterChance) {
            return null;
        }

        return this.guardCounterAttacks[
            Math.floor(Math.random() * this.guardCounterAttacks.length)
        ];
    }

    /**
     * 获取弹开后的反击招式
     */
    getKnockbackCounter(): CounterAttack {
        return this.knockbackCounterAttacks[
            Math.floor(Math.random() * this.knockbackCounterAttacks.length)
        ];
    }

    /**
     * 自定义反击动作库
     */
    setCustomCounterAttacks(guardCounters: CounterAttack[], knockbackCounters: CounterAttack[]) {
        this.guardCounterAttacks = guardCounters;
        this.knockbackCounterAttacks = knockbackCounters;
    }
}

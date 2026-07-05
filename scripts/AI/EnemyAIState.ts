// EnemyAIState.ts - 敌人AI状态定义
import { _decorator } from 'cc';
const { ccclass } = _decorator;

/** 敌人AI状态 */
export enum EnemyAIState {
    PATROL = 'patrol',           // 巡逻
    IDLE = 'idle',               // 站岗放哨
    ALERT = 'alert',             // 警觉（听到声音）
    COMBAT = 'combat',           // 战斗
    KNOCKBACK = 'knockback',     // 弹开后退
    DEAD = 'dead'                // 死亡
}

/** 敌人类型 */
export enum EnemyType {
    MINION = 'minion',           // 小兵（共用AI）
    ELITE = 'elite',             // 精英怪（调整参数）
    BOSS = 'boss'                // Boss（单独AI）
}

/** AI决策参数 */
export interface AIConfig {
    // 视野系统
    viewDistance: number;         // 视野距离
    viewAngle: number;           // 视野角度（度）
    
    // 战斗参数
    attackCooldown: number;      // 攻击冷却时间
    defenseProbability: number;  // 防御概率（0-1）
    defenseReactionTime: number; // 防御反应时间（秒）
    counterChance: number;       // 反击概率
    
    // 巡逻参数
    patrolSpeed: number;         // 巡逻速度
    patrolIdleTime: number;      // 在巡逻点停留时间
    
    // 仇恨相关
    combatTimeout: number;       // 战斗超时时间（丢失目标）
    alertDuration: number;       // 警觉持续时间
    
    // 弹开参数
    knockbackDuration: number;   // 弹开持续时间
    knockbackRecoverTime: number;// 弹开恢复时间
}

/** 默认AI配置（小兵） */
export const DEFAULT_AI_CONFIG: AIConfig = {
    viewDistance: 12,
    viewAngle: 120,
    attackCooldown: 1.5,
    defenseProbability: 0.6,
    defenseReactionTime: 0.3,
    counterChance: 0.7,
    patrolSpeed: 80,
    patrolIdleTime: 2,
    combatTimeout: 5,
    alertDuration: 2,
    knockbackDuration: 0.5,
    knockbackRecoverTime: 0.8
};

/** 精英怪配置（更难） */
export const ELITE_AI_CONFIG: AIConfig = {
    ...DEFAULT_AI_CONFIG,
    defenseProbability: 0.8,     // 防御概率更高
    defenseReactionTime: 0.2,    // 反应更快
    counterChance: 0.85,         // 反击概率更高
    patrolSpeed: 100
};

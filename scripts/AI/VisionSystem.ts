// VisionSystem.ts - 视野检测与仇恨系统
import { _decorator, Component, Node, Vec3, geometry, PhysicsSystem2D } from 'cc';
const { ccclass } = _decorator;
import { AIConfig } from './EnemyAIState';

export interface HatredTarget {
    node: Node;
    distance: number;
    lastSeenPos: Vec3;
    lastSeenTime: number;
}

@ccclass('VisionSystem')
export class VisionSystem extends Component {
    private visibleTargets: Set<Node> = new Set();
    private currentTarget: HatredTarget | null = null;
    private targetLostTimer: number = 0;

    /**
     * 检测视野内的目标
     * @param config AI配置
     * @param targetNode 目标节点（通常是玩家）
     */
    updateVision(config: AIConfig, targetNode: Node): boolean {
        if (!targetNode) return false;

        const myPos = this.node.worldPosition;
        const targetPos = targetNode.worldPosition;
        const toTarget = Vec3.subtract(new Vec3(), targetPos, myPos);
        const distance = toTarget.length();

        // 1. 距离检查
        if (distance > config.viewDistance) {
            return false;
        }

        // 2. 角度检查（视野扇形）
        const forward = this.node.forward || new Vec3(1, 0, 0);
        Vec3.normalize(toTarget, toTarget);
        const dot = Vec3.dot(forward, toTarget);
        const angle = Math.acos(Math.max(-1, Math.min(1, dot))) * (180 / Math.PI);

        if (angle > config.viewAngle / 2) {
            return false;
        }

        // 3. 射线检测（检查是否被遮挡）
        const ray = new geometry.Ray(
            myPos.x, myPos.y, myPos.z,
            toTarget.x, toTarget.y, toTarget.z
        );

        const result = PhysicsSystem2D.instance.raycastClosest(ray, 0xffffffff, distance);
        if (result && result.collider.node !== targetNode) {
            // 被遮挡了
            return false;
        }

        // 4. 视野内，更新仇恨目标
        this.setHatredTarget(targetNode, distance, targetPos);
        this.targetLostTimer = 0;

        return true;
    }

    /**
     * 设置仇恨目标
     */
    setHatredTarget(target: Node, distance: number, seenPos: Vec3) {
        if (!this.currentTarget || this.currentTarget.node !== target) {
            console.log(`🎯 Hatred target acquired: ${target.name}`);
            this.visibleTargets.add(target);
        }

        this.currentTarget = {
            node: target,
            distance: distance,
            lastSeenPos: seenPos,
            lastSeenTime: Date.now() / 1000
        };
    }

    /**
     * 获取当前仇恨目标
     */
    getHatredTarget(): HatredTarget | null {
        return this.currentTarget;
    }

    /**
     * 失去仇恨目标（超时或其他原因）
     */
    loseTarget(config: AIConfig) {
        this.targetLostTimer += 1 / 60;  // 假设60fps

        if (this.targetLostTimer >= config.combatTimeout) {
            console.log('💨 Target lost');
            this.currentTarget = null;
            this.targetLostTimer = 0;
            return true;
        }

        return false;
    }

    /**
     * 直接获得仇恨（被攻击、被看到等）
     */
    acquireTargetDirectly(target: Node) {
        this.setHatredTarget(target, 0, target.worldPosition);
        console.log(`⚔️ Hatred acquired directly: ${target.name}`);
    }
}

// PatrolSystem.ts - 巡逻与放哨
import { _decorator, Component, Node, Vec3, Tween, tween } from 'cc';
const { ccclass, property } = _decorator;

export interface PatrolPoint {
    position: Vec3;
    waitTime: number;     // 在此点等待时间（0表示仅通过）
    action?: () => void;  // 到达此点时执行的动作
}

@ccclass('PatrolSystem')
export class PatrolSystem extends Component {
    private patrolPoints: PatrolPoint[] = [];
    private currentPatrolIndex: number = 0;
    private isWaiting: boolean = false;
    private waitTimer: number = 0;
    private moveTween: Tween<any> | null = null;

    /**
     * 初始化巡逻路线
     * @param points 巡逻点数组
     * @param startIndex 起始点索引
     */
    initPatrolRoute(points: PatrolPoint[], startIndex: number = 0) {
        this.patrolPoints = points;
        this.currentPatrolIndex = startIndex;

        console.log(`📍 Patrol route initialized with ${points.length} points`);

        // 从起始点开始巡逻
        this.moveToNextPatrolPoint();
    }

    /**
     * 移动到下一个巡逻点
     */
    private moveToNextPatrolPoint() {
        if (this.patrolPoints.length === 0) return;

        const targetPoint = this.patrolPoints[this.currentPatrolIndex];
        const moveDistance = Vec3.distance(this.node.position, targetPoint.position);
        const patrolSpeed = 80; // 默认速度
        const moveDuration = moveDistance / patrolSpeed;

        console.log(`→ Moving to patrol point ${this.currentPatrolIndex}`);

        // 中止之前的动画
        if (this.moveTween) {
            this.moveTween.stop();
        }

        // 使用 Tween 平滑移动
        this.moveTween = tween(this.node)
            .to(moveDuration, { position: targetPoint.position }, { easing: 'linear' })
            .call(() => {
                this.onReachPatrolPoint(targetPoint);
            })
            .start();
    }

    /**
     * 到达巡逻点
     */
    private onReachPatrolPoint(point: PatrolPoint) {
        console.log(`��� Reached patrol point ${this.currentPatrolIndex}`);

        // 执行该点的自定义动作
        if (point.action) {
            point.action();
        }

        // 如果需要等待，进入等待状态
        if (point.waitTime > 0) {
            this.isWaiting = true;
            this.waitTimer = point.waitTime;
        } else {
            // 立即前往下一个点
            this.moveToNextPoint();
        }
    }

    /**
     * 移动到下一个点
     */
    private moveToNextPoint() {
        this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        this.moveToNextPatrolPoint();
    }

    /**
     * 中止巡逻
     */
    pausePatrol() {
        if (this.moveTween) {
            this.moveTween.stop();
            this.moveTween = null;
        }
        this.isWaiting = false;
    }

    /**
     * 恢复巡逻
     */
    resumePatrol() {
        this.moveToNextPatrolPoint();
    }

    /**
     * 更新巡逻状态（等待计时）
     */
    update(dt: number) {
        if (this.isWaiting) {
            this.waitTimer -= dt;
            if (this.waitTimer <= 0) {
                this.isWaiting = false;
                this.moveToNextPoint();
            }
        }
    }

    /**
     * 获取当前巡逻点位置
     */
    getCurrentPatrolPoint(): Vec3 {
        if (this.patrolPoints.length === 0) return this.node.position;
        return this.patrolPoints[this.currentPatrolIndex].position;
    }

    /**
     * 创建简单的巡逻点列表
     */
    static createSimplePatrolRoute(points: Vec3[], waitTime: number = 1): PatrolPoint[] {
        return points.map(pos => ({
            position: pos,
            waitTime: waitTime
        }));
    }
}

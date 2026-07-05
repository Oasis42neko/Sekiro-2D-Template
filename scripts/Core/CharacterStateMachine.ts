// CharacterStateMachine.ts - 状态机与动画同步
import { _decorator, Component, AnimationComponent, Node } from 'cc';
const { ccclass, property } = _decorator;
import { AttackPhase, DefensePhase } from './AttackPhase';

enum CharState {
    IDLE = 'idle',
    RUNNING = 'running',
    JUMPING = 'jumping',
    FALLING = 'falling',
    ATTACKING = 'attack',
    PARRYING = 'parry',
    HIT = 'hit',
    DEAD = 'dead'
}

@ccclass('CharacterStateMachine')
export class CharacterStateMachine extends Component {
    @property(AnimationComponent)
    animComp: AnimationComponent = null;

    private _currentState: CharState = CharState.IDLE;
    private _nextState: CharState | null = null;
    private _stateTimer: number = 0;

    // 动画状态对应的事件
    private _stateHandlers: Map<CharState, {
        onEnter: () => void;
        onExit: () => void;
        onUpdate: (dt: number) => void;
    }> = new Map();

    onLoad() {
        this.setupStateHandlers();
    }

    /**
     * 状态转换：分离 exit -> enter 逻辑
     */
    setState(newState: CharState) {
        if (newState === this._currentState) return;

        // 1. 离开旧状态
        const oldHandler = this._stateHandlers.get(this._currentState);
        oldHandler?.onExit();

        // 2. 进入新状态
        this._currentState = newState;
        this._stateTimer = 0;

        const newHandler = this._stateHandlers.get(newState);
        newHandler?.onEnter();

        // 3. 播放对应动画
        this.playAnimationForState(newState);
    }

    playAnimationForState(state: CharState) {
        // 停止其他动画
        this.animComp?.stop();

        // 播放当前状态动画
        switch (state) {
            case CharState.IDLE:
                this.animComp?.play('idle');
                break;
            case CharState.RUNNING:
                this.animComp?.play('run');
                break;
            case CharState.JUMPING:
                this.animComp?.play('jump');
                break;
            case CharState.FALLING:
                this.animComp?.play('fall');
                break;
            case CharState.ATTACKING:
                this.animComp?.play('attack');
                break;
            case CharState.PARRYING:
                this.animComp?.play('parry');
                break;
            case CharState.HIT:
                this.animComp?.play('hit');
                break;
        }
    }

    setupStateHandlers() {
        this._stateHandlers.set(CharState.IDLE, {
            onEnter: () => console.log('-> IDLE'),
            onExit: () => { },
            onUpdate: (dt) => { }
        });

        this._stateHandlers.set(CharState.JUMPING, {
            onEnter: () => {
                console.log('-> JUMPING');
            },
            onExit: () => { },
            onUpdate: (dt) => { }
        });

        this._stateHandlers.set(CharState.ATTACKING, {
            onEnter: () => {
                console.log('-> ATTACKING');
            },
            onExit: () => { },
            onUpdate: (dt) => {
                if (this.animComp && !this.animComp.isPlaying) {
                    this.setState(CharState.IDLE);
                }
            }
        });

        this._stateHandlers.set(CharState.PARRYING, {
            onEnter: () => {
                console.log('-> PARRYING');
            },
            onExit: () => { },
            onUpdate: (dt) => {
                if (this.animComp && !this.animComp.isPlaying) {
                    this.setState(CharState.IDLE);
                }
            }
        });
    }

    /**
     * 主更新循环：状态驱动一切
     */
    update(dt: number) {
        this._stateTimer += dt;

        // 1. 当前状态的更新逻辑
        const handler = this._stateHandlers.get(this._currentState);
        handler?.onUpdate(dt);

        // 2. 处理状态转换请求
        if (this._nextState) {
            this.setState(this._nextState);
            this._nextState = null;
        }
    }

    getCurrentState() {
        return this._currentState;
    }
}

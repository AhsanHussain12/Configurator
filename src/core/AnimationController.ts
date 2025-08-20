import { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";

// AnimationController: play/pause/reset all animation groups
export class AnimationController {
	private groups: AnimationGroup[] = [];

	attach(groups: AnimationGroup[]): void {
		this.groups = groups;
	}

	play(): void {
		for (const g of this.groups) g.start(true);
	}

	pause(): void {
		for (const g of this.groups) g.pause();
	}

	reset(): void {
		for (const g of this.groups) {
			g.stop();
			g.reset();
		}
	}
}



'use strict';
class Motion {
  currentFrame = 0;
  lastFrame = 0;
  isLoop = false;
  isFinished = false;
  constructor(target, first, last, loop) {
    this.target = target;
    this.firstFrame = first;
    this.currentFrame = Math.trunc(first);
    this.lastFrame = Math.trunc(last);
    this.isLoop = loop;
    this.isFinished = false;
  }
  Play() {
    if (this.currentFrame < this.lastFrame) {
      this.target.pose(this.currentFrame);
      this.currentFrame += 1;
    } else {
      if (this.currentFrame === this.lastFrame) {
        if (!this.isLoop) {
          this.target.pose(this.lastFrame);
          this.isFinished = true;
        } else {
          this.currentFrame = Math.trunc(this.firstFrame);
        }
      }
    }
  }
  Reset() {
    this.currentFrame = Math.trunc(this.firstFrame);
    this.isFinished = false;
  }
  get Finished() {
    return this.isFinished;
  }
}

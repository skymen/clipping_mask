export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();
      this.isStart = true;

      const properties = this._getInitProperties();
      if (properties) {
        this.isStart = properties[0];
        this.isVisible = properties[1];
      }
    }

    // Start and end markers must draw even when offscreen, or the scissor is
    // never set (content draws unclipped) or never removed (the clip leaks
    // into everything drawn after). This assumes Construct adds an opt-out of
    // viewport culling like this one; today the engine never calls it, so a
    // marker outside the screen still breaks clipping.
    _isAlwaysDrawn() {
      return true;
    }

    _draw(renderer) {
      if (this.isStart) {
        const x = this.x;
        const y = this.y;
        const w = this.width;
        const h = this.height;
        const ox = this.originX;
        const oy = this.originY;
        const [left, top] = this.layer.layerToDrawSurface(
          x - ox * w,
          y - oy * h,
        );
        const [right, bottom] = this.layer.layerToDrawSurface(
          x + (1 - ox) * w,
          y + (1 - oy) * h,
        );
        renderer.setScissorRect(left, top, right - left, bottom - top);
      } else {
        renderer.removeScissorRect();
      }
    }

    _saveToJson() {
      return {
        isStart: this.isStart,
      };
    }

    _loadFromJson(o) {
      this.isStart = o.isStart;
    }
  };
}

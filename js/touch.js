/* =========================================================
   js/touch.js — Silnik dotyku Multi-Touch (Pointer Events) v0.4
   Obsługuje również natychmiastowe przechwycenie chwytu przy
   wyjmowaniu przedmiotu z rączki Zosi lub Mai.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const TAP_THRESHOLD_PX = 10;

  class TouchPhysicsManager {
    constructor(stageEl, options) {
      this.stageEl = stageEl;
      this.onStartDrag = (options && options.onStartDrag) || function () {};
      this.onTapItem = (options && options.onTapItem) || function () {};
      this.onDropItem = (options && options.onDropItem) || function () {};
      this.onMoveItem = (options && options.onMoveItem) || function () {};

      this.activePointers = new Map();

      this.handlePointerMove = this.handlePointerMove.bind(this);
      this.handlePointerUp = this.handlePointerUp.bind(this);

      window.addEventListener("pointermove", this.handlePointerMove, { passive: false });
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("pointercancel", this.handlePointerUp);
    }

    beginDrag(el, itemRecord, e, forceMoved = false) {
      for (const drag of this.activePointers.values()) {
        if (drag.el === el) return;
      }

      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}

      el.classList.remove("boing");
      el.classList.add("is-dragging");

      const dragState = {
        pointerId: e.pointerId,
        el: el,
        item: itemRecord,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startItemX: itemRecord.x,
        startItemY: itemRecord.y,
        moved: Boolean(forceMoved)
      };

      this.activePointers.set(e.pointerId, dragState);
      this.applyTransform(el, itemRecord.x, itemRecord.y, 1.07);
      this.onStartDrag(itemRecord, e);
    }

    attachItem(el, itemRecord) {
      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        // Jeśli kliknięto w slot przedmiotu trzymanego w rączce, jego własny handler przejmie gest
        if (e.target && e.target.closest && e.target.closest(".held-item-slot")) return;

        e.preventDefault();
        e.stopPropagation();
        this.beginDrag(el, itemRecord, e, false);
      });
    }

    handlePointerMove(e) {
      const drag = this.activePointers.get(e.pointerId);
      if (!drag) return;
      e.preventDefault();

      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;

      if (!drag.moved && Math.hypot(dx, dy) > TAP_THRESHOLD_PX) {
        drag.moved = true;
      }

      const bounds = this.stageEl.getBoundingClientRect();
      const maxX = Math.max(0, bounds.width - drag.item.width);
      const minY = 8;
      const maxY = Math.max(minY, bounds.height - drag.item.height + 36);

      const nextX = Math.min(maxX, Math.max(0, drag.startItemX + dx));
      const nextY = Math.min(maxY, Math.max(minY, drag.startItemY + dy));

      drag.item.x = nextX;
      drag.item.y = nextY;

      this.applyTransform(drag.el, nextX, nextY, 1.07);
      this.onMoveItem(drag.item, e);
    }

    handlePointerUp(e) {
      const drag = this.activePointers.get(e.pointerId);
      if (!drag) return;

      this.activePointers.delete(e.pointerId);
      drag.el.classList.remove("is-dragging");

      try {
        if (drag.el.hasPointerCapture(e.pointerId)) {
          drag.el.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      const bounds = this.stageEl.getBoundingClientRect();
      const safeMaxY = Math.max(18, bounds.height - drag.item.height + 6);
      if (drag.item.y > safeMaxY) {
        drag.item.y = safeMaxY;
      }

      this.applyTransform(drag.el, drag.item.x, drag.item.y, 1);

      void drag.el.offsetWidth;
      drag.el.classList.add("boing");

      if (!drag.moved) {
        this.onTapItem(drag.item, e);
      } else {
        this.onDropItem(drag.item, e);
      }
    }

    applyTransform(el, x, y, scale) {
      el.style.setProperty("--tx", `${Math.round(x)}px`);
      el.style.setProperty("--ty", `${Math.round(y)}px`);
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) scale(${scale})`;
    }
  }

  ns.TouchPhysicsManager = TouchPhysicsManager;
})(window.TocaDomek);

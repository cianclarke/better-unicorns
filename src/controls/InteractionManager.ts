/**
 * InteractionManager handles mouse and touch input events for the renderer.
 * Provides event delegation and gesture detection (pinch-to-zoom).
 */
export class InteractionManager {
  private domElement: HTMLElement;
  private eventHandlers: Map<string, Set<Function>>;
  private touchStartDistance: number = 0;
  private lastTouchDistance: number = 0;
  private isTouching: boolean = false;

  constructor(domElement: HTMLElement) {
    this.domElement = domElement;
    this.eventHandlers = new Map();
    
    this.setupMouseEvents();
    this.setupTouchEvents();
  }

  /**
   * Set up mouse event listeners for desktop interaction
   */
  private setupMouseEvents(): void {
    this.domElement.addEventListener('mousedown', this.handleMouseDown);
    this.domElement.addEventListener('mousemove', this.handleMouseMove);
    this.domElement.addEventListener('mouseup', this.handleMouseUp);
    this.domElement.addEventListener('wheel', this.handleWheel);
    
    // Prevent context menu on right-click
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * Set up touch event listeners for mobile interaction
   */
  private setupTouchEvents(): void {
    this.domElement.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    this.domElement.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    this.domElement.addEventListener('touchend', this.handleTouchEnd);
  }

  /**
   * Handle mouse down event
   */
  private handleMouseDown = (event: MouseEvent): void => {
    this.emit('mousedown', {
      x: event.clientX,
      y: event.clientY,
      button: event.button,
      originalEvent: event
    });
  };

  /**
   * Handle mouse move event
   */
  private handleMouseMove = (event: MouseEvent): void => {
    this.emit('mousemove', {
      x: event.clientX,
      y: event.clientY,
      movementX: event.movementX,
      movementY: event.movementY,
      originalEvent: event
    });
  };

  /**
   * Handle mouse up event
   */
  private handleMouseUp = (event: MouseEvent): void => {
    this.emit('mouseup', {
      x: event.clientX,
      y: event.clientY,
      button: event.button,
      originalEvent: event
    });
  };

  /**
   * Handle mouse wheel event for zooming
   */
  private handleWheel = (event: WheelEvent): void => {
    this.emit('wheel', {
      deltaY: event.deltaY,
      deltaX: event.deltaX,
      originalEvent: event
    });
  };

  /**
   * Handle touch start event
   */
  private handleTouchStart = (event: TouchEvent): void => {
    this.isTouching = true;
    
    // Single touch
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      this.emit('touchstart', {
        x: touch.clientX,
        y: touch.clientY,
        touchCount: 1,
        originalEvent: event
      });
    }
    
    // Multi-touch (pinch gesture)
    if (event.touches.length === 2) {
      event.preventDefault();
      this.touchStartDistance = this.getTouchDistance(event.touches);
      this.lastTouchDistance = this.touchStartDistance;
      
      this.emit('pinchstart', {
        distance: this.touchStartDistance,
        originalEvent: event
      });
    }
  };

  /**
   * Handle touch move event
   */
  private handleTouchMove = (event: TouchEvent): void => {
    // Single touch move
    if (event.touches.length === 1) {
      const touch = event.touches[0];
      this.emit('touchmove', {
        x: touch.clientX,
        y: touch.clientY,
        touchCount: 1,
        originalEvent: event
      });
    }
    
    // Pinch-to-zoom gesture
    if (event.touches.length === 2) {
      event.preventDefault();
      const currentDistance = this.getTouchDistance(event.touches);
      const delta = currentDistance - this.lastTouchDistance;
      const scale = currentDistance / this.touchStartDistance;
      
      this.emit('pinchmove', {
        distance: currentDistance,
        delta: delta,
        scale: scale,
        originalEvent: event
      });
      
      this.lastTouchDistance = currentDistance;
    }
  };

  /**
   * Handle touch end event
   */
  private handleTouchEnd = (event: TouchEvent): void => {
    this.isTouching = false;
    
    this.emit('touchend', {
      touchCount: event.touches.length,
      originalEvent: event
    });
    
    // Pinch gesture ended
    if (event.touches.length < 2 && this.touchStartDistance > 0) {
      this.emit('pinchend', {
        originalEvent: event
      });
      
      this.touchStartDistance = 0;
      this.lastTouchDistance = 0;
    }
  };

  /**
   * Calculate distance between two touch points for pinch gesture detection
   */
  private getTouchDistance(touches: TouchList): number {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Register an event handler
   * @param event - Event name to listen for
   * @param handler - Callback function to execute
   */
  public on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  /**
   * Unregister an event handler
   * @param event - Event name to stop listening for
   * @param handler - Callback function to remove
   */
  public off(event: string, handler: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.eventHandlers.delete(event);
      }
    }
  }

  /**
   * Emit an event to all registered handlers
   * @param event - Event name to emit
   * @param data - Data to pass to handlers
   */
  private emit(event: string, data?: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for "${event}":`, error);
        }
      });
    }
  }

  /**
   * Check if currently touching
   */
  public isTouchActive(): boolean {
    return this.isTouching;
  }

  /**
   * Clean up all event listeners and handlers
   */
  public dispose(): void {
    // Remove mouse event listeners
    this.domElement.removeEventListener('mousedown', this.handleMouseDown);
    this.domElement.removeEventListener('mousemove', this.handleMouseMove);
    this.domElement.removeEventListener('mouseup', this.handleMouseUp);
    this.domElement.removeEventListener('wheel', this.handleWheel);
    
    // Remove touch event listeners
    this.domElement.removeEventListener('touchstart', this.handleTouchStart);
    this.domElement.removeEventListener('touchmove', this.handleTouchMove);
    this.domElement.removeEventListener('touchend', this.handleTouchEnd);
    
    // Clear all event handlers
    this.eventHandlers.clear();
  }
}

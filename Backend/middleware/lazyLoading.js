/**
 * Simple lazy loading middleware for Express routes
 * Loads route modules only when they are first accessed
 */
class LazyRouteLoader {
  constructor() {
    this.routeCache = new Map();
  }

  /**
   * Lazy load a route module
   * @param {string} routePath - Path to the route module
   * @returns {Function} Express router
   */
  loadRoute(routePath) {
    if (this.routeCache.has(routePath)) {
      return this.routeCache.get(routePath);
    }

    try {
      const routeModule = require(routePath);
      this.routeCache.set(routePath, routeModule);
      console.log(`✅ Lazy loaded route: ${routePath}`);
      return routeModule;
    } catch (error) {
      console.error(`❌ Failed to lazy load route: ${routePath}`, error);
      throw error;
    }
  }

  /**
   * Create a lazy loading middleware for a specific route
   * @param {string} routePath - Path to the route module
   * @returns {Function} Express middleware
   */
  createLazyMiddleware(routePath) {
    return (req, res, next) => {
      try {
        const router = this.loadRoute(routePath);
        // Use the router as middleware
        router(req, res, next);
      } catch (error) {
        console.error('Lazy loading error:', error);
        res.status(500).json({
          success: false,
          message: 'Route loading failed',
          error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
      }
    };
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getCacheStats() {
    return {
      cachedRoutes: this.routeCache.size
    };
  }

  /**
   * Clear route cache
   */
  clearCache() {
    this.routeCache.clear();
    console.log('🧹 Route cache cleared');
  }
}

// Create singleton instance
const lazyLoader = new LazyRouteLoader();

module.exports = lazyLoader; 
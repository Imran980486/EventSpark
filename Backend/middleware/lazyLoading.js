
class LazyRouteLoader {
  constructor() {
    this.routeCache = new Map();
  }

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

  getCacheStats() {
    return {
      cachedRoutes: this.routeCache.size
    };
  }

  clearCache() {
    this.routeCache.clear();
    console.log('🧹 Route cache cleared');
  }
}

// Create singleton instance
const lazyLoader = new LazyRouteLoader();

module.exports = lazyLoader; 
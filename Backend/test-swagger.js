const request = require('supertest');
const app = require('./server');

describe('Swagger Documentation', () => {
  test('should serve Swagger UI at /api-docs', async () => {
    const response = await request(app)
      .get('/api-docs')
      .expect(200);
    
    expect(response.text).toContain('swagger-ui');
    expect(response.text).toContain('EventSpark API');
  });

  test('should serve Swagger JSON at /api-docs/swagger.json', async () => {
    const response = await request(app)
      .get('/api-docs/swagger.json')
      .expect(200);
    
    expect(response.body).toHaveProperty('openapi');
    expect(response.body).toHaveProperty('info');
    expect(response.body.info.title).toBe('EventSpark API');
  });

  test('health endpoint should work', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);
    
    expect(response.text).toBe('EventSpark Auth Backend is running!');
  });
}); 
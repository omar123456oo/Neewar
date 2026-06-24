const assert = require('node:assert/strict');

const baseUrl = process.env.APP_URL || 'http://127.0.0.1:3000';
async function request(path, options = {}) {
  const response = await fetch(baseUrl + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json();
  assert.ok(response.ok, `${path} failed: ${data.message || response.status}`);
  return data;
}

async function checkApi() {
  const health = await request('/api/health');
  assert.equal(health.database, 'connected');

  const places = await request('/api/places?budget=Medium&maxDistance=20');
  assert.ok(places.length >= 3);
  assert.ok(places.every(place => place.match.score >= 0 && place.match.score <= 100));

  const email = `check-${Date.now()}@example.com`;
  const account = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName: 'API Check', email, password: 'test-password', age: 29, relationshipStatus: 'Dating' })
  });
  assert.ok(account.token);
  const headers = { Authorization: `Bearer ${account.token}` };

  const favorite = await request(`/api/places/${places[0]._id}/favorite`, { method: 'POST', headers });
  assert.equal(favorite.favorite, true);

  const assistant = await request('/api/planner/assistant', {
    method: 'POST',
    body: JSON.stringify({ message: 'I want somewhere romantic under 1500 EGP' })
  });
  assert.ok(assistant.suggestions.length > 0);

  const plan = await request('/api/planner', {
    method: 'POST',
    body: JSON.stringify({ budget: 2500, hours: 5 })
  });
  assert.ok(plan.plan.length > 0);
  assert.ok(plan.totalCost <= 2500);

  console.log('Live API checks passed: database, recommendations, auth, favorites, assistant, and planner.');
}

checkApi().catch(error => {
  console.error(error);
  process.exit(1);
});

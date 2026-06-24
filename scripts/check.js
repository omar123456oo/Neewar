const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('../server');
const Place = require('../models/Place');
const User = require('../models/User');
const places = require('../data/places');

async function check() {
  assert.equal(places.length, 6, 'Seed data should contain six places');
  for (const place of places) {
    const validation = new Place(place).validateSync();
    assert.equal(validation, undefined, `${place.name} should be valid`);
  }

  const user = new User({ fullName: 'Demo User', email: 'demo@example.com', password: 'hashed-password' });
  assert.equal(user.validateSync(), undefined, 'Default user profile should be valid');

  const home = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.match(home, /Less searching[.]<br><em>More living[.]<\/em>/);
  assert.match(home, /id="placesGrid"/);
  assert.match(home, /id="plannerForm"/);

  const mountedLayers = app._router.stack.filter(layer => layer.name === 'router');
  assert.ok(mountedLayers.length >= 3, 'Auth, places, and planner routers should be mounted');
  assert.ok(app._router.stack.some(layer => layer.name === 'serveStatic'), 'Static frontend should be mounted');

  console.log('Checks passed: models, seed data, frontend structure, and Express routing.');
}

check().catch(error => {
  console.error(error);
  process.exit(1);
});

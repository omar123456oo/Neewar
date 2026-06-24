require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Place = require('./models/Place');
const seedPlaces = require('./data/places');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/places', require('./routes/places'));
app.use('/api/planner', require('./routes/planner'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, req, res, next) => { console.error(error); res.status(500).json({ message: error.message || 'Something went wrong.' }); });
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const port = process.env.PORT || 3000;
const bundledMongoPort = Number(process.env.BUNDLED_MONGO_PORT || 27018);
let localMongo;

async function tryMongo(uri, timeout = 1500) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: timeout });
    return true;
  } catch {
    await mongoose.disconnect().catch(() => {});
    return false;
  }
}

async function connectDatabase() {
  const configuredUri = process.env.MONGODB_URI;
  const primaryUri = configuredUri || 'mongodb://127.0.0.1:27017/nawwar';
  if (await tryMongo(primaryUri, 3000)) {
    console.log(`MongoDB connected: ${configuredUri ? 'configured database' : 'localhost'}`);
    return;
  }
  if (configuredUri || process.env.NODE_ENV === 'production') {
    throw new Error(`Could not connect to ${configuredUri || primaryUri}`);
  }

  const bundledUri = `mongodb://127.0.0.1:${bundledMongoPort}/nawwar`;
  if (await tryMongo(bundledUri)) {
    console.log(`Reused the bundled MongoDB on port ${bundledMongoPort}.`);
    return;
  }
  console.warn('Local MongoDB is unavailable; starting the bundled development database…');

  // Zorin 18 is Ubuntu 24.04 based, but MongoDB's downloader does not identify it directly.
  if (process.platform === 'linux' && !process.env.MONGOMS_DISTRO) {
    const osRelease = fs.existsSync('/etc/os-release') ? fs.readFileSync('/etc/os-release', 'utf8') : '';
    if (/^ID=zorin$/m.test(osRelease)) process.env.MONGOMS_DISTRO = 'ubuntu-24.04';
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const localDbPath = path.join(__dirname, '.mongodb-data');
  fs.mkdirSync(localDbPath, { recursive: true });
  localMongo = await MongoMemoryServer.create({
    instance: {
      dbName: 'nawwar',
      dbPath: localDbPath,
      port: bundledMongoPort,
      storageEngine: 'wiredTiger'
    }
  });
  await mongoose.connect(localMongo.getUri(), { dbName: 'nawwar' });
  console.log('Bundled MongoDB connected (data persists in .mongodb-data).');
}

async function start() {
  try {
    await connectDatabase();
    if (await Place.countDocuments() === 0) await Place.insertMany(seedPlaces);
    return await new Promise((resolve, reject) => {
      const server = app.listen(port, () => {
        console.log(`Nawwar is running at http://localhost:${port}`);
        resolve(server);
      });
      server.once('error', reject);
    });
  } catch (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`Nawwar is already running at http://localhost:${port}. Stop the existing process before starting another one.`);
    } else {
      console.error('MongoDB connection failed:', error.message);
      console.error('Start MongoDB locally or set MONGODB_URI to a MongoDB Atlas connection string.');
    }
    await shutdown();
    process.exitCode = 1;
  }
}

async function shutdown() {
  await mongoose.disconnect().catch(() => {});
  if (localMongo) await localMongo.stop().catch(() => {});
}
process.once('SIGINT', async () => { await shutdown(); process.exit(0); });
process.once('SIGTERM', async () => { await shutdown(); process.exit(0); });

if (require.main === module) start();
module.exports = { app, start, connectDatabase, shutdown };

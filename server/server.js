require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();

app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

let sightings;
let views;

// Get all the saved visitor cards
app.get('/api/sightings', async (req, res) => {
    try {
        const items = await sightings
            .find()
            .sort({ createdAt: -1 })
            .toArray();

        res.json({ items });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not load sightings' });
    }
});

// saves a new visitor card
app.post('/api/sightings', async (req, res) => {
    try {
        const { name, insect, insectName, color, strokes } = req.body;


        const colours = [
            'red', 'yellow', 'purple', 'blue',
            'green', 'pink', 'moss'
        ];

        const insects = [
            'ladybug', 'bee', 'butterfly', 'dragonfly',
            'grasshopper', 'spider', 'firefly'
        ];

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            !colours.includes(color) ||
            !insects.includes(insect) ||
            typeof insectName !== 'string' ||
            !Array.isArray(strokes) ||
            strokes.length > 40
        ) {
            return res.status(400).json({ error: 'Invalid visitor card' });
        }

        const card = {
            name: name.trim().slice(0, 28),
            insect,
            insectName,
            color,
            strokes,
            createdAt: new Date().toISOString()
        };

        const result = await sightings.insertOne(card);

        res.status(201).json({
            ...card,
            _id: result.insertedId
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not save visitor card' });
    }
});

// deletes a visitor card by its ID
app.delete('/api/sightings/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid visitor card ID'
            });
        }

        const result = await sightings.deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: 'Visitor card not found'
            });
        }

        res.json({ message: 'Visitor card deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Could not delete visitor card'
        });
    }
});

// ---------- daily visitor count ----------
// one document per day: { _id: '2027-01-01', visitors, views, pages: { index: 4, sporex: 2 } }

// only real pages can be counted
const pageNames = new Set(
    fs.readdirSync(path.join(__dirname, '..'))
        .filter(file => file.endsWith('.html'))
        .map(file => file.replace('.html', ''))
);

const botPattern = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit/i;

// today's date in ireland, like 2027-01-01
function today() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin' }).format(new Date());
}

// remembers who has been counted today so a visitor is only counted once.
// it's a scrambled code kept in memory, never saved, and wiped every day (and when the server restarts)
let seen = { day: '', salt: '', people: new Set() };

function isNewToday(req, day) {
    if (seen.day !== day) {
        seen = { day, salt: crypto.randomBytes(16).toString('hex'), people: new Set() };
    }
    const address = (req.get('x-forwarded-for') || req.socket.remoteAddress || '').split(',')[0];
    const code = crypto.createHash('sha256')
        .update(seen.salt + address + req.get('user-agent'))
        .digest('hex');

    if (seen.people.has(code)) return false;
    seen.people.add(code);
    return true;
}

// views.js calls this when a page opens
app.post('/api/views', async (req, res) => {
    const page = req.body?.page;
    if (!pageNames.has(page) || botPattern.test(req.get('user-agent') || 'bot')) {
        return res.sendStatus(204);
    }

    try {
        const day = today();
        await views.updateOne(
            { _id: day },
            { $inc: { views: 1, visitors: isNewToday(req, day) ? 1 : 0, [`pages.${page}`]: 1 } },
            { upsert: true }
        );
    } catch (err) {
        console.error(err);
    }
    res.sendStatus(204);
});

// the numbers for the stats page: every day so far, oldest first
app.get('/api/garden-stats', async (req, res) => {
    try {
        const days = await views.find().sort({ _id: 1 }).toArray();
        res.set('Cache-Control', 'no-store').json({ today: today(), days });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not load the stats' });
    }
});

// my stats page. not linked anywhere, and search engines are told to leave it out
app.get('/garden-stats', (req, res) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(path.join(__dirname, 'garden-stats.html'));
});

// serve the website files
app.use(express.static(path.join(__dirname, '..')));

// connects to mongo and starts the server
async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing from your .env file');
        }

        await client.connect();

        const db = client.db(process.env.DB_NAME || 'portfolio');
        sightings = db.collection('sightings');
        views = db.collection('views');

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Website running at http://localhost:${port}/playground.html`);
        });
    } catch (err) {
        console.error('Could not start server:', err.message);
    }
}

startServer();
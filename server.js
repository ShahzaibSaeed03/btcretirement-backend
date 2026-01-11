const express = require('express');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Persistent file storing unique IPs
const VISITOR_FILE = 'uniqueVisitors.json';

// Initialize file
if (!fs.existsSync(VISITOR_FILE)) {
  fs.writeFileSync(VISITOR_FILE, JSON.stringify({ visitors: [] }));
}

// Helper: read visitors
function readVisitors() {
  try {
    const data = fs.readFileSync(VISITOR_FILE, 'utf-8');
    if (!data) return []; // empty file
    const json = JSON.parse(data);
    return json.visitors || [];
  } catch (err) {
    // if file is corrupt, reset it
    fs.writeFileSync(VISITOR_FILE, JSON.stringify({ visitors: [] }));
    return [];
  }
}


// Helper: write visitors
function writeVisitors(visitors) {
  try {
    fs.writeFileSync(VISITOR_FILE, JSON.stringify({ visitors }));
  } catch (err) {
    console.error('Error writing visitor file:', err);
  }
}


// Middleware to get IP address
function getClientIp(req) {
  return req.headers['x-forwarded-for'] || req.connection.remoteAddress;
}

// GET current visitor count
app.get('/visitors', (req, res) => {
  const visitors = readVisitors();
  res.json({ count: visitors.length });
});

// POST to add visitor if not already counted
app.post('/visitors', (req, res) => {
  const ip = getClientIp(req);
  const visitors = readVisitors();

  if (!visitors.includes(ip)) {
    visitors.push(ip);
    writeVisitors(visitors);
  }

  res.json({ count: visitors.length });
});

app.listen(PORT, () => {
  console.log(`Visitor server running at http://localhost:${PORT}`);
});

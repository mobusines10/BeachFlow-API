const { beaches } = require("../data/store");

// GET all beaches - للكل
exports.getAll = (req, res) => {
  res.json(beaches);
};

// GET one beach - للكل
exports.getOne = (req, res) => {
  const beach = beaches.find(b => b.id == req.params.id);
  if (!beach) return res.status(404).json({ message: "Beach not found" });
  res.json(beach);
};

// POST add beach - admin only
exports.addBeach = (req, res) => {
  const { name, location, price, availableTickets, images } = req.body;

  if (!name || !location || !price || !availableTickets) {
    return res.status(400).json({ message: "Missing beach info" });
  }

  const beach = {
    id: beaches.length + 1,
    name,
    location,
    price,
    availableTickets,
    images: images || [],
    createdAt: new Date()
  };

  beaches.push(beach);
  res.status(201).json({ message: "Beach added", beach });
};

// PUT update beach - admin only
exports.updateBeach = (req, res) => {
  const beach = beaches.find(b => b.id == req.params.id);
  if (!beach) return res.status(404).json({ message: "Beach not found" });

  const { name, location, price, availableTickets, images } = req.body;
  if (name) beach.name = name;
  if (location) beach.location = location;
  if (price) beach.price = price;
  if (availableTickets) beach.availableTickets = availableTickets;
  if (images) beach.images = images;

  res.json({ message: "Beach updated", beach });
};

// DELETE beach - admin only
exports.deleteBeach = (req, res) => {
  const index = beaches.findIndex(b => b.id == req.params.id);
  if (index === -1) return res.status(404).json({ message: "Beach not found" });

  beaches.splice(index, 1);
  res.json({ message: "Beach deleted" });
};

//search about beaches
exports.getSearch = (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    return res.status(400).json({ message: "Search query is required" });
  }

  const results = beaches.filter(b => 
    b.name.toLowerCase().includes(query.toLowerCase()) ||
    b.location.toLowerCase().includes(query.toLowerCase())
  );

  if (results.length === 0) {
    return res.status(404).json({ message: "No beaches found" });
  }

  res.json({ results });
};
// Server file for backend APIs
const express = require('express');

const app = express();
app.use(express.json());

// Define routes
app.get('/', (req, res) => {
    res.send('API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

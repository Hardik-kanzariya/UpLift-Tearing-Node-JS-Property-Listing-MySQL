const express = require('express');
const port = process.env.PORT || 9000;

const app = express();
const db = require('./config/db.config.js');
const morgan = require("morgan");
const cors = require("cors");
const routes = require("./routes/index.js");
const userCron = require("./constants/index.js");

// middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// routes
app.use("/api", routes);

//  server and db 
db.query('SELECT 1').then(() => {
    console.log("db is Connected!");
    app.listen(port, ()=>{
    console.log(`Server is running on port http://localhost:${port}`);
}); 
}).catch((err) => {
    console.log(err, "Error connecting to db");
    process.exit(1);
}); 



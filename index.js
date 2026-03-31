const express = require("express");
const app = express();
const port = 3000 || process.env.port;
const database = require("./config/database");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const routesApiVer1 = require("./apis/v1/index.route");

require("dotenv").config();
if (process.env.NODE_ENV !== "production") {
  require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
}

database.connect();

app.use(cors());

app.use(cookieParser("Spinach273"));

// parse application/json
app.use(bodyParser.json());

// Routes Version 1
routesApiVer1(app);

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});

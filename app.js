let express = require("express");
let app = express();
let server = require("http").createServer(app);
const cors = require("cors");
io = require("socket.io")(server, {
  handlePreflightRequest: (req, res) => {
    const headers = {
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Origin": req.headers.origin, //or the specific origin you want to give access to,
      "Access-Control-Allow-Credentials": true,
    };
    res.writeHead(200, headers);
    res.end();
  },
});
const cookieParser = require("cookie-parser");
let triggeredEnd = false;

app.use(cors());
app.use(cookieParser("doubletakelabs-wts"));
app.use(express.json());

app.use(function (req, res, next) {
  var cookie = req.signedCookies["connect.sid"];
  if (cookie === undefined) {
    var randomNumber = Math.random().toString();
    randomNumber = randomNumber.substring(2, randomNumber.length);
    res.cookie("connect.sid", randomNumber, {
      maxAge: 7200000,
      httpOnly: false,
      signed: true,
    });
    //console.log('cookie created successfully');
  } else {
    // yes, cookie was already present
  }
  next(); // <-- important!
});

function getCookieID(str) {
  if (str == undefined) {
    return "none";
  }
  try {
    //console.log(str);
    let inputString = str.split("connect.sid=")[1];
    if (inputString.includes("; io")) {
      inputString = inputString.substring(0, inputString.indexOf(";"));
    } else if (inputString.includes("; Path")) {
      inputString = inputString.substring(0, inputString.indexOf(";"));
    } else {
    }
    return inputString;
  } catch (error) {
    console.log(error);
  }
}

app.use(express.urlencoded());
app.use(express.static(`${__dirname}/public`));

app.get("/", function (req, res) {
  res.sendFile(`${__dirname}/html/index.html`);
});

app.get("/admin", function (req, res) {
  res.sendFile(`${__dirname}/html/admin.html`);
});

io.on("connection", function (socket) {
  console.log("a visitor connected");
  socket.join("app");
  if (triggeredEnd) socket.emit("end");
  else socket.emit("start");

  let userID = getCookieID(socket.request.headers.cookie);
  let timestamp = new Date(new Date().toUTCString());
  //if (dbo.isConnected()) dbEvent(userID, timestamp, { event: "connected" });

  socket.on("event", function (msg) {
    let user = getCookieID(socket.request.headers.cookie);
    let timestamp = new Date(new Date().toUTCString());
    //if (dbo.isConnected()) dbEvent(user, timestamp, msg.event);
  });

  socket.on("start", function (msg) {
    console.log("experience started");
    triggeredEnd = false;
    io.in("app").emit("start");
  });

  socket.on("end", function (msg) {
    console.log("experience ended");
    triggeredEnd = true;
    io.in("app").emit("end");
  });

  socket.on("disconnect", function () {
    console.log("a visitor disconnected");
    let event = { event: "disconnected" };
    let user = getCookieID(socket.request.headers.cookie);
    let timestamp = new Date(new Date().toUTCString());
    //if (dbo.isConnected()) dbEvent(user, timestamp, event);
  });
});

server.listen(3000, function () {
  //dbo.connectToServer(function (err) {
  //  if (err) console.error(err);
  //});
  console.log("listening on *:3000");
});

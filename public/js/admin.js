(function () {
  var socket = io();

  socket.on("start", function (msg) {
    console.log("experience started");
    document.getElementById("status").innerHTML =
      "THE EXPERIENCE IS CURRENTLY OPEN.";
    triggeredEnd = false;
  });

  socket.on("end", function (msg) {
    console.log("experience ended");
    document.getElementById("status").innerHTML =
      "THE EXPERIENCE IS CURRENTLY CLOSED.";
    triggeredEnd = true;
  });

  document.getElementById("start").addEventListener("click", function () {
    socket.emit("start");
    socket.emit("event", {
      event: { event: "triggered-start" },
    });
  });

  document.getElementById("end").addEventListener("click", function () {
    socket.emit("end");
    socket.emit("event", {
      event: { event: "triggered-end" },
    });
  });
})();

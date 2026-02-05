let set_count = 0;
let audio_explore = new Audio("audio/explore1.mp3");
let audio_fragment = new Audio("audio/track1.mp3");
let audio_decay = null;

let start = true;
let startCount = 1;
let end = false;
let end_count = 1;

let test = "A";

let storyStarted;

let looped = false;
let triggeredEnd = false;

let played = [0, 0, 0, 0, 0, 0];

let nextStoryTimeout;
let interval = 10000;

(function () {
  document.addEventListener(
    "touchmove",
    function (event) {
      if (event.scale !== 1) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  document.ondblclick = function (e) {
    e.preventDefault();
  };

  var socket = io();
  fitty(".fit");

  socket.on("start", function (msg) {
    console.log("experience started");
    triggeredEnd = false;
  });

  socket.on("end", function (msg) {
    console.log("experience ended");
    triggeredEnd = true;
  });

  setTimeout(function () {
    new Image().src = "/img/start.jpg";
  }, 1000);
  /*

  let uri = window.location.href;
  let testVal = uri.split("?")[1];
  if (testVal == "15") {
    console.log("15");
    test = "set";
    interval = 15000;
  } else if (testVal == "30") {
    console.log("30");
    test = "set";
    interval = 30000;
  } else if (testVal == "c") {
    test = "agency";
  }
  */
  test = "set";
  socket.emit("event", {
    event: { event: "test-type", test: test },
  });

  function randFromRange(min, max) {
    // min and max included
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  document.getElementById("pause").addEventListener("click", function () {
    if (!audio_fragment.paused && audio_fragment.currentTime) {
      audio_fragment.pause();
      audio_explore.play();
      document.getElementById("pause").getElementsByTagName("img")[0].src =
        "img/play.svg";
      document.getElementById("play-text").innerHTML = "PAUSED";
    } else {
      audio_fragment.play();
      audio_explore.pause();
      document.getElementById("pause").getElementsByTagName("img")[0].src =
        "img/pause.svg";
      document.getElementById("play-text").innerHTML = "PLAYING";
    }
  });

  document.getElementById("continue").addEventListener("click", function () {
    if (audio_decay && typeof audio_decay.pause === "function") {
      try {
        audio_decay.pause();
        audio_decay = null;
      } catch (error) {
        console.log(error);
      }
    }

    if (start) {
      document
        .getElementById("start_text" + startCount)
        .classList.add("hidden");
      startCount++;
      document
        .getElementById("start_text" + startCount)
        .classList.remove("hidden");
      fitty.fitAll();
      if (startCount > 4) {
        start = false;
        document.getElementById("text_page").classList.add("start-image");
        document.getElementById("continue").classList.add("start_btn");
        document.getElementById("continue").classList.remove("continue_btn");
        document.getElementById("continue").innerHTML = "START TO EXPLORE";
      }
    } else if (end) {
      if (end_count != 1) {
        document
          .getElementById("ending_text" + (end_count - 1))
          .classList.add("hidden");
      }
      socket.emit("event", { event: { event: "completed" } });
      document.getElementById("select_page").classList.add("hidden");
      document
        .getElementById("ending_text" + end_count)
        .classList.remove("hidden");
      document.getElementById("text_page").classList.remove("hidden");
      if (end_count > 2) {
        document.getElementById("continue").classList.add("display_none");
      }
      end_count++;
      console.log(end_count);
    } else {
      document
        .getElementById("start_text" + startCount)
        .classList.add("hidden");
      document.getElementById("text_page").classList.remove("start-image");
      document.getElementById("continue").classList.remove("start_btn");
      document.getElementById("continue").classList.add("continue_btn");
      document.getElementById("continue").innerHTML = "CONTINUE";
      set_count++;
      if (set_count > 5) {
        set_count = 1;
        looped = true;
        socket.emit("event", { event: { event: "looped" } });
      }
      socket.emit("event", { event: { event: "continue", set: set_count } });
      document.getElementById("text_page").classList.add("hidden");
      document.getElementById("select_page").classList.remove("hidden");
      if (test == "agency") {
        document.getElementById("agency").classList.remove("display_none");
      }
      if (looped) audio_explore.src = "audio/explore6.mp3";
      else if (set_count == 7) {
        // forcing explore6 audio to play in test A, instead of explore7 at end of experience
        audio_explore.src = "audio/explore6.mp3";
      } else {
        audio_explore.src = "audio/explore" + set_count + ".mp3";
      }
      console.log(set_count);
      audio_explore.loop = true;
      audio_explore.play();
      if (test == "set") {
        audio_fragment.play();
        audio_fragment.pause();
        nextStoryTimeout = setTimeout(playStory, interval);
      }
    }
  });

  document.getElementById("agency").addEventListener("click", function () {
    if (!storyStarted) {
      playStory();
      document.getElementById("agency").classList.add("btn_grey");
      //document.getElementById("agency").innerHTML = "PLAY MUSIC";
      return;
    }
  });

  document
    .getElementById("continue_end")
    .addEventListener("click", function () {
      socket.emit("event", { event: { event: "completed" } });
      document.getElementById("select_page").classList.add("hidden");
      document.getElementById("ending_text1").classList.remove("hidden");
      document.getElementById("text_page").classList.remove("hidden");
      document.getElementById("continue_end").classList.add("display_none");
      end_count++;
      end = true;
      audio_explore.pause();
      // audio_explore = "";
      audio_explore.src = "audio/explore7.mp3";
      audio_explore.play();
    });

  // no promise support (<=IE11)
  if (!("Promise" in window)) {
    return;
  }

  function playStory() {
    if (triggeredEnd) {
      document.getElementById("agency").classList.add("display_none");
      document.getElementById("main_text").innerHTML = "TIME HAS RUN OUT.";
      document.getElementById("continue_end").classList.remove("display_none");
      return;
    }
    if (!storyStarted) {
      if (set_count < 6) {
        audio_explore.pause();
        let rand;
        let found = 0;
        let loop = 0;
        while (found == 0) {
          if (loop == 10) {
            document.getElementById("agency").classList.remove("btn_grey");
            return;
          }
          rand = randFromRange(1, played.length);
          console.log(rand);
          if (played[rand - 1] == 0) {
            found = 1;
            played[rand - 1] = 1;
          }
          loop++;
        }
        audio_fragment.src = "audio/track" + rand + ".mp3";
        document.getElementById("audio_page").classList.remove("hidden");
        audio_fragment.play();
        storyStarted = true;
        audio_fragment.addEventListener("ended", playExplore, { once: true });
      } else if (test == "set") {
        audio_fragment.play();
        audio_fragment.pause();
        nextStoryTimeout = setTimeout(playStory, interval);
      }
    } else {
      audio_fragment.play();
      audio_explore.pause();
    }
  }

  function playDecay() {
    if (audio_explore && typeof audio_explore.pause === "function") audio_explore.pause();
    if (audio_fragment && typeof audio_fragment.pause === "function") audio_fragment.pause();
    storyStarted = false;
    if (looped == true) audio_decay = new Audio("audio/decay6.mp3");
    else {
      audio_decay = new Audio("audio/decay" + set_count + ".mp3");
    }
    console.log(set_count);
    audio_decay.play();
    audio_decay.addEventListener("ended", playExplore, { once: true });
  }

  function playExplore() {
    document.getElementById("audio_page").classList.add("hidden");
    // audio_explore = "";
    storyStarted = false;
    set_count++;
    if (looped) audio_explore.src = "audio/explore6.mp3";
    else if (set_count == 7) {
      // forcing explore6 audio to play in test A, instead of explore7 at end of experience
      audio_explore.src = "audio/explore6.mp3";
    } else {
      audio_explore.src = "audio/explore" + set_count + ".mp3";
    }
    audio_explore.play();
    audio_explore.loop = true;
    document.getElementById("agency").classList.remove("btn_grey");
    if (test == "set") {
      nextStoryTimeout = setTimeout(playStory, interval);
    }
  }

  // called when all fonts loaded
  function redrawFitty() {
    document.documentElement.classList.add("fonts-loaded");
    document.getElementById("loading").style.display = "none";
    fitty.fitAll();
  }

  // CSS Font Loading API
  function native() {
    // load our custom Oswald font
    var fontGothic = new FontFace(
      "Industrial Gothic Single Std",
      "url(../font/IndustrialGothicSingleStd.woff2)",
      {
        style: "normal",
        weight: "100",
      }
    );
    document.fonts.add(fontGothic);
    fontGothic.load();

    // if all fonts loaded redraw fitty
    document.fonts.ready.then(redrawFitty);
  }

  // FontFaceObserver
  function fallback() {
    var style = document.createElement("style");
    style.textContent =
      '@font-face { font-family: Industrial Gothic Single Std; src: url(../font/IndustrialGothicSingleStd.woff2) format("woff2");}';
    document.head.appendChild(style);

    var s = document.createElement("script");
    s.src =
      "https://cdnjs.cloudflare.com/ajax/libs/fontfaceobserver/2.0.13/fontfaceobserver.standalone.js";
    s.onload = function () {
      new FontFaceObserver("Industrial Gothic Single Std")
        .load()
        .then(redrawFitty);
    };
    document.body.appendChild(s);
  }

  // Does the current browser support the CSS Font Loading API?
  if ("fonts" in document) {
    native();
  } else {
    fallback();
  }
})();

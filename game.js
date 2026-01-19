// ===============================
// RESET NAME ON PAGE REFRESH
// ===============================
sessionStorage.removeItem("playerName");

// ===============================
// GLOBAL VARIABLES
// ===============================
var buttonColours = ["red", "blue", "green", "yellow"];

var gamePattern = [];
var userClickedPattern = [];

var started = false;
var level = 0;

var score = 0;
var highScore = localStorage.getItem("highScore") || 0;

var phase = 1;
var gamePaused = false;

var playerName = sessionStorage.getItem("playerName");

$("#high-score").text(highScore);
$("#score").text(score);

// ===============================
// START GAME (KEY PRESS)
// ===============================
$(document).keypress(function () {

  if (!started && !gamePaused) {

    if (!playerName) {
      playerName = prompt("Enter your name:");
      if (!playerName) playerName = "Player";
      sessionStorage.setItem("playerName", playerName);
    }

    started = true;

    // 🔥 PLAY INTRO (SYNCED)
    playIntro(playerName);
  }
});

// ===============================
// INTRO (AUDIO + ANIMATION SYNC)
// ===============================
function playIntro(name) {

  var banner = $("#intro-banner");
  var introAudio = new Audio("sounds/welcome.mp3");

  banner
    .removeClass("show-intro")
    .text("Welcome " + name);

  // start animation
  setTimeout(() => banner.addClass("show-intro"), 50);

  // play audio
  introAudio.volume = 0.9;
  introAudio.play();

  // 🔑 when audio ends → start game
  introAudio.onended = function () {

    banner.removeClass("show-intro");
    banner.text("");

    startGame();
  };
}

// ===============================
// ACTUAL GAME START
// ===============================
function startGame() {

  level = 0;
  score = 0;
  phase = 1;
  gamePattern = [];
  userClickedPattern = [];

  $("#score").text(score);
  $("#level-fill").css("width", "0%");
  $("#instruction-text").text("Watch the pattern");

  nextSequence();
}

// ===============================
// NEXT SEQUENCE
// ===============================
function nextSequence() {

  userClickedPattern = [];
  level++;

  updateLevelText();
  $("#level-fill").css("width", "0%");

  var randomNumber = Math.floor(Math.random() * 4);
  var randomChosenColour = buttonColours[randomNumber];
  gamePattern.push(randomChosenColour);

  playFullSequence();
}

// ===============================
// PLAY FULL PATTERN
// ===============================
function playFullSequence() {

  gamePaused = true;
  $("#instruction-text").text("Watch the pattern");

  let i = 0;

  let interval = setInterval(() => {

    let colour = gamePattern[i];

    $("#" + colour)
      .fadeIn(150)
      .fadeOut(150)
      .fadeIn(150);

    playSound(colour);

    i++;

    if (i >= gamePattern.length) {
      clearInterval(interval);
      gamePaused = false;
      $("#instruction-text").text("Your turn");
    }

  }, 600);
}

// ===============================
// USER CLICK
// ===============================
$(".btn").click(function () {

  if (!started || gamePaused) return;

  let userColour = $(this).attr("id");
  userClickedPattern.push(userColour);

  playSound(userColour);
  animatePress(userColour);

  let points = getPoints();
  score += points;
  $("#score").text(score);
  showScore(points);

  let progress =
    (userClickedPattern.length / gamePattern.length) * 100;
  $("#level-fill").css("width", progress + "%");

  checkAnswer(userClickedPattern.length - 1);
});

// ===============================
// CHECK ANSWER
// ===============================
function checkAnswer(index) {

  if (userClickedPattern[index] === gamePattern[index]) {

    if (userClickedPattern.length === gamePattern.length) {

      if (level % 5 === 0) {
        showPhaseComplete();
        return;
      }

      setTimeout(nextSequence, 1000);
    }

  } else {
    gameOver();
  }
}

// ===============================
// PHASE COMPLETE
// ===============================
function showPhaseComplete() {

  gamePaused = true;
  phase++;

  $("#phase-text").text("🎉 Phase " + (phase - 1) + " Completed!");
  $("#phase-overlay").fadeIn();

  setTimeout(() => {

    $("#phase-overlay").fadeOut();

    if (phase > 10) {
      saveHighScore();
      $("#phase-text").text("🏆 Thanks for Playing!");
      $("#phase-overlay").fadeIn();
      $("#restart-btn").show();
      started = false;
      return;
    }

    gamePaused = false;
    nextSequence();

  }, 3000);
}

// ===============================
// GAME OVER
// ===============================
function gameOver() {

  playSound("wrong");

  $("body").addClass("game-over");
  setTimeout(() => $("body").removeClass("game-over"), 200);

  $("#instruction-text").text("Game Over ❌ Press any key");
  $("#level-fill").css("width", "0%");

  saveHighScore();
  startOver();
}

// ===============================
// HELPERS
// ===============================
function getPoints() {
  if (level <= 5) return 2;
  if (level <= 15) return 3;
  if (level <= 30) return 4;
  return 5;
}

function saveHighScore() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
    $("#high-score").text(highScore);
  }
}

function updateLevelText() {
  let phaseNo = Math.ceil(level / 5);
  let levelNo = ((level - 1) % 5) + 1;
  $("#level-text").text("Phase " + phaseNo + " • Level " + levelNo);
}

function showScore(points) {
  $("#score-float")
    .text("+" + points)
    .css("opacity", "1")
    .css("animation", "scorePop 1s");

  setTimeout(() => {
    $("#score-float").css("opacity", "0").css("animation", "none");
  }, 1000);
}

function playSound(name) {
  new Audio("sounds/" + name + ".mp3").play();
}

function animatePress(colour) {
  $("#" + colour).addClass("pressed");
  setTimeout(() => $("#" + colour).removeClass("pressed"), 100);
}

function startOver() {
  started = false;
  level = 0;
  gamePattern = [];
  userClickedPattern = [];
}

$("#restart-btn").click(() => location.reload());

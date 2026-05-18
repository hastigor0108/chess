const board = document.getElementById("board");
const turnText = document.getElementById("turn");
const restartBtn = document.getElementById("restartBtn");

const pieces = {
  r: "♜",
  n: "♞",
  b: "♝",
  q: "♛",
  k: "♚",
  p: "♟",

  R: "♖",
  N: "♘",
  B: "♗",
  Q: "♕",
  K: "♔",
  P: "♙"
};

let currentPlayer = "white";
let selectedSquare = null;

let boardState = [
  ["r","n","b","q","k","b","n","r"],
  ["p","p","p","p","p","p","p","p"],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["P","P","P","P","P","P","P","P"],
  ["R","N","B","Q","K","B","N","R"]
];

function createBoard() {

  board.innerHTML = "";

  for(let row = 0; row < 8; row++) {

    for(let col = 0; col < 8; col++) {

      const square = document.createElement("div");

      square.classList.add("square");

      if((row + col) % 2 === 0) {
        square.classList.add("white");
      } else {
        square.classList.add("black");
      }

      square.dataset.row = row;
      square.dataset.col = col;

      const piece = boardState[row][col];

      if(piece !== "") {

        square.textContent = pieces[piece];

        // WHITE PLAYER PIECES
        if(piece === piece.toUpperCase()) {
          square.classList.add("white-piece");
        }

        // BLACK PLAYER PIECES
        else {
          square.classList.add("black-piece");
        }
      }

      square.addEventListener("click", handleClick);

      board.appendChild(square);
    }
  }
}

function handleClick(e) {

  const row = parseInt(e.target.dataset.row);
  const col = parseInt(e.target.dataset.col);

  const clickedPiece = boardState[row][col];

  // MOVE PIECE
  if(selectedSquare) {

    const oldRow = selectedSquare.row;
    const oldCol = selectedSquare.col;

    const selectedPiece = boardState[oldRow][oldCol];

    if(isValidMove(selectedPiece, oldRow, oldCol, row, col)) {

      const capturedPiece = boardState[row][col];

      boardState[row][col] = selectedPiece;
      boardState[oldRow][oldCol] = "";

      // WIN CHECK
      if(capturedPiece === "k") {

        createBoard();

        setTimeout(() => {
          alert("🎉 White Player Wins!");
        }, 100);

      } else if(capturedPiece === "K") {

        createBoard();

        setTimeout(() => {
          alert("🎉 Black Player Wins!");
        }, 100);
      }

      currentPlayer =
        currentPlayer === "white" ? "black" : "white";

      turnText.textContent =
        "Turn: " +
        currentPlayer.charAt(0).toUpperCase() +
        currentPlayer.slice(1);
    }

    selectedSquare = null;
    createBoard();
  }

  // SELECT PIECE
  else {

    if(clickedPiece !== "") {

      // WHITE TURN
      if(
        currentPlayer === "white" &&
        clickedPiece === clickedPiece.toUpperCase()
      ) {

        selectedSquare = { row, col };
        highlightSquare(row, col);
      }

      // BLACK TURN
      if(
        currentPlayer === "black" &&
        clickedPiece === clickedPiece.toLowerCase()
      ) {

        selectedSquare = { row, col };
        highlightSquare(row, col);
      }
    }
  }
}

function highlightSquare(row, col) {

  createBoard();

  const squares = document.querySelectorAll(".square");

  squares.forEach(square => {

    if(
      parseInt(square.dataset.row) === row &&
      parseInt(square.dataset.col) === col
    ) {
      square.classList.add("selected");
    }
  });
}

function isPathClear(oldRow, oldCol, newRow, newCol) {

  let rowDirection = Math.sign(newRow - oldRow);
  let colDirection = Math.sign(newCol - oldCol);

  let currentRow = oldRow + rowDirection;
  let currentCol = oldCol + colDirection;

  while(currentRow !== newRow || currentCol !== newCol) {

    if(boardState[currentRow][currentCol] !== "") {
      return false;
    }

    currentRow += rowDirection;
    currentCol += colDirection;
  }

  return true;
}

function isValidMove(piece, oldRow, oldCol, newRow, newCol) {

  const targetPiece = boardState[newRow][newCol];

  if(piece === "") return false;

  const isWhite = piece === piece.toUpperCase();

  // DON'T CAPTURE OWN PIECES
  if(
    targetPiece !== "" &&
    (targetPiece === targetPiece.toUpperCase()) === isWhite
  ) {
    return false;
  }

  const rowDiff = newRow - oldRow;
  const colDiff = newCol - oldCol;

  switch(piece.toLowerCase()) {

    // PAWN
    case "p":

      const direction = isWhite ? -1 : 1;

      // MOVE FORWARD
      if(colDiff === 0 && targetPiece === "") {

        if(rowDiff === direction) {
          return true;
        }

        // FIRST DOUBLE MOVE
        if(
          ((isWhite && oldRow === 6) ||
          (!isWhite && oldRow === 1)) &&
          rowDiff === 2 * direction &&
          boardState[oldRow + direction][oldCol] === ""
        ) {
          return true;
        }
      }

      // DIAGONAL CAPTURE
      if(
        Math.abs(colDiff) === 1 &&
        rowDiff === direction &&
        targetPiece !== ""
      ) {
        return true;
      }

      return false;

    // ROOK
    case "r":

      if(oldRow === newRow || oldCol === newCol) {
        return isPathClear(oldRow, oldCol, newRow, newCol);
      }

      return false;

    // KNIGHT
    case "n":

      return (
        (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) ||
        (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2)
      );

    // BISHOP
    case "b":

      if(Math.abs(rowDiff) === Math.abs(colDiff)) {
        return isPathClear(oldRow, oldCol, newRow, newCol);
      }

      return false;

    // QUEEN
    case "q":

      if(
        oldRow === newRow ||
        oldCol === newCol ||
        Math.abs(rowDiff) === Math.abs(colDiff)
      ) {
        return isPathClear(oldRow, oldCol, newRow, newCol);
      }

      return false;

    // KING
    case "k":

      return (
        Math.abs(rowDiff) <= 1 &&
        Math.abs(colDiff) <= 1
      );

    default:
      return false;
  }
}

// RESTART GAME
restartBtn.addEventListener("click", () => {

  boardState = [
    ["r","n","b","q","k","b","n","r"],
    ["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],
    ["R","N","B","Q","K","B","N","R"]
  ];

  currentPlayer = "white";
  selectedSquare = null;

  turnText.textContent = "Turn: White";

  createBoard();
});

// START GAME
createBoard();
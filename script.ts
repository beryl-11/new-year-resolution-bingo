const bingoBoard = document.querySelectorAll(".bingo-slot");

bingoBoard.forEach((slot, count) => {if (count != 13) {
    console.log(slot);
}});
// Declare all useful elements as variables
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const editButton = document.getElementById("edit-button");

// Initiate starting start of site (edit or view)
let editMode = false;

// Iterate through board slots and
// 1) Based on state, determine if text or input
// 2) Add event listener for texts that changes color of box when clicked
if (!editMode) {
    slots?.forEach((slot, count) => {
        if (count !== 12) {
            slot.addEventListener("click", () => slotClickHandler(count));
            slot.style.color = "black";
        }
    })
}

// Event Handlers
function slotClickHandler(c) {
    let s = document.getElementById(`slot${c+1}`);
    s.style.backgroundColor = "green";
}
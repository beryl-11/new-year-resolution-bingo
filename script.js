// CSS variables

// Declare all useful elements as variables
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const editButton = document.getElementById("edit-button");

// Initiate starting start of site (edit or view)
let editMode = false;

// Switch to edit mode on click of editButton

// Iterate through board slots and
// 1) Based on state, determine if text or input
// 2) Add event listener for texts that changes color of box when clicked
slots?.forEach((slot, count) => {
    let inputBox = slot.getElementsByTagName("input")[0];
    if (!editMode) {
        if (count !== 12) {
            // remove the input option since this is not edit mode
            if (inputBox !== undefined) {
            inputBox.setAttribute("disabled", "");
        }
            slot.addEventListener("click", () => slotClickHandler(slot));
            inputBox.addEventListener("click", () => console.log("J"))
        }
    } else {
        inputBox.removeAttribute("disabled");
    }
})

// Event Handlers
function slotClickHandler(s) {
    s.classList.toggle("completed");
}

// CSS variables

// Declare all useful elements as variables
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const modeToggle = document.getElementById("edit-save-toggle");

// handler collection
let slotClickHandlers = [];

// Initiate starting state of site (edit or view)
let editMode = false;
switchToDisplay();

// check editMode
modeToggle.addEventListener("click", checkEditMode);

// Event Handlers
// Switch to edit mode on click of editButton
function checkEditMode() {
    console.log("handling edit");
    editMode = modeToggle.checked;

    // switch mode based on editMode
    if (editMode) {
        switchToEdit();
    } else {
        switchToDisplay();
    }

}

function slotClickHandler(s) {
    return function() {
        s.classList.toggle("completed");
        console.log("handle slot click");
    }
}

// =========== Modes ===========
function switchToDisplay() {
    slots?.forEach((slot) => {
        let displayBox = slot.getElementsByClassName("slot-display")[0];
        let inputBox = slot.getElementsByClassName("slot-input")[0];

        // TODO: edit the text of the display box based on data and display
        if (displayBox !== undefined) displayBox.classList.remove("hide");

        // remove the input option since this is not edit mode
        if (inputBox !== undefined) inputBox.classList.add("hide");

        // add click event handler from slots
        let currSlotClickHandler = slotClickHandler(slot);
        slotClickHandlers.push(currSlotClickHandler);
        slot.addEventListener("click", currSlotClickHandler);
    })
}

function switchToEdit() {
    slots?.forEach((slot, i) => {
        // remove click event listener from slots
        slot.removeEventListener("click", slotClickHandlers[i]);

        let displayBox = slot.getElementsByClassName("slot-display")[0];
        let inputBox = slot.getElementsByTagName("input")[0];

        // hide display box
        if (displayBox !== undefined) displayBox.classList.add("hide");

        // show the input option
        if (inputBox !== undefined) inputBox.classList.remove("hide");
    })

    slotClickHandlers = [];
}
// Imports
import { auth, db } from "./firebase.js";
import { signInAnonymously } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Declare all useful elements as variables
const signInButton = document.getElementById("sign-in-button");
const signOutButton = document.getElementById("sign-out-button");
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

// Authentication
// remove sign out button at start
signOutButton.addEventListener("click", handleSignOut);
signOutButton.parentElement.removeChild(signOutButton);

// check for sign in and handle it
signInButton.addEventListener("click", handleSignIn);

// Event Handlers
// handle signing in
function handleSignIn() {
    // sign in
    signInAnonymously(auth).then(() => {
        console.log("sign in success!");
    }).catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(`${errorCode}: ${errorMessage}`);
    });

    // change appearance
    signInButton.parentElement.appendChild(signOutButton);
    signInButton.parentElement.removeChild(signInButton);
}

function handleSignOut() {
    console.log("sign out clicked");
    // change appearance
    signOutButton.parentElement.appendChild(signInButton);
    signOutButton.parentElement.removeChild(signOutButton);
}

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
    return function () {
        s.classList.toggle("completed");
        console.log("handle slot click");
    }
}

// =========== Modes ===========
function switchToDisplay() {
    slots?.forEach((slot) => {
        // set div to not contenteditable
        slot.setAttribute("contenteditable", "false");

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

        // set div to contenteditable
        slot.setAttribute("contenteditable", "true");
    })

    slotClickHandlers = [];
}
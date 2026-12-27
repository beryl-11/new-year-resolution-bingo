// Imports
import { auth, db } from "./firebase.js";
import { signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Declare all useful elements as variables
const authButton = document.getElementById("auth-button");
console.log(authButton);
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const modeToggle = document.getElementById("edit-save-toggle");

// track site states
let editMode = false;
let signedOut = true;

// handler collection
let slotClickHandlers = [];

// Initiate starting state of site (edit or view)
switchToDisplay();

// check editMode
modeToggle.addEventListener("click", checkEditMode);

// Authentication
// check auth state
authButton.addEventListener("click", handleAuth);

// Event Handlers
// handle authentication depending on signedOut
function handleAuth() {
    if (signedOut) {
        // sign in to firebase
        signInAnonymously(auth).then(() => {
            // switch state
            signedOut = false;
            console.log("sign in success!");

            // change appearance upon success
            authButton.textContent = "Sign Out";
        }).catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error(`${errorCode}: ${errorMessage}`);
        });
    } else {
        // sign out from firebase
        signOut(auth).then(() => {
            // switch state
            signedOut = true;
            console.log("signed out successfully!");
        }).catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error(`${errorCode}: ${errorMessage}`);
        })

        // change appearance
        authButton.textContent = "Sign In";
    }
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
// Imports
import { auth, db } from "./firebase.js";
import { signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Declare all useful elements as variables
const authButton = document.getElementById("auth-button");
const friendsButton = document.getElementById("friends-button");
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const modeToggle = document.getElementById("edit-save-toggle");

// track site states
let editMode = false;
let uid = auth.currentUser;
const default_resolutions = ["", "", "", "", "", "", "", "", "", "", "", "", "BINGO", "", "", "", "", "", "", "", "", "", "", "", ""];

// handler collection
let slotClickHandlers = [];

// check editMode
modeToggle.addEventListener("click", checkEditMode);

// Authentication
// check auth state
authButton.addEventListener("click", handleAuth);

/** Initializes an empty dataset for the the given {@link uid}. */
async function createDBEntry() {
    await setDoc(doc(db, "users", uid), {
        resolutions: default_resolutions,
        friends: []
    });
}

// Friends Button
friendsButton.addEventListener("click", showFriendsModal);

// Event Handlers
/** Handle authentication depending on {@link uid}. If no uid, assume that user is not logged in and sign user in. Otherwise, sign out. */ 
function handleAuth() {
    if (!uid) {
        // sign in to firebase
        signInAnonymously(auth).then(() => {
            // update uid
            uid = auth.currentUser.uid;
            console.log("sign in success!", uid);

            // change appearance upon success
            authButton.textContent = "Sign Out";
            switchToDisplay();

            // create new database entry for user
            createDBEntry();

        }).catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error(`${errorCode}: ${errorMessage}`);
        });
    } else {
        // sign out from firebase
        signOut(auth).then(() => {
            // update uid
            uid = null;
            console.log("signed out successfully!");

            // change appearance upon success
            authButton.textContent = "Sign In";
            switchToDisplay();
        }).catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error(`${errorCode}: ${errorMessage}`);
        })
    }
}

/** Handle click event on friendsButton */
function showFriendsModal() {
    alert("Friends option coming soon");
}

/** Checks {@link editMode} and switches to the appropriate mode accordingly. */ 
function checkEditMode() {
    editMode = modeToggle.checked;

    // switch mode based on editMode
    if (editMode) {
        switchToEdit();
    } else {
        switchToDisplay();
    }

}

/** Handle when a slot is clicked. Adds the completed class to the slot.
 * 
 * @param s - the bingo slot that was clicked.
 */
function slotClickHandler(s) {
    return function () {
        s.classList.toggle("completed");
    }
}

// =========== Modes ===========
/** Switch bingo board to display mode. Slots are not editable in this mode. */
function switchToDisplay() {
    slots?.forEach((slot, i) => {
        // set div to not contenteditable
        slot.setAttribute("contenteditable", "false");

        // add click event handler from slots
        let currSlotClickHandler = slotClickHandler(slot);
        slotClickHandlers.push(currSlotClickHandler);
        slot.addEventListener("click", currSlotClickHandler);

        // retrieve data and edit slot text content
        getSlotText(i).then((slotText) => slot.textContent = slotText);
    })
}

/** Make bingo board to be editable. */
function switchToEdit() {
    slots?.forEach((slot, i) => {
        // remove click event listener from slots
        slot.removeEventListener("click", slotClickHandlers[i]);

        // set div to contenteditable
        slot.setAttribute("contenteditable", "true");
    })

    slotClickHandlers = [];
}

// =========== Firestore Database ===========
/** Retrieves the text that should be displayed in a board slot.
 * 
 * @param {number} slotIndex - the index number associated with the slot whose text the function should retrieve.
 * @return {string} A string containing the text associated with the inputted slot index.
 */
async function getSlotText(slotIndex) {
    if (uid) {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            // return the corresponding resolution to display in the bingo slot
            return docSnap.data().resolutions[slotIndex];
        } else {
            // docSnap.data() will be undefined in this case
            console.log("No such document!");
            return default_resolutions[slotIndex];
        }
    } else {
        return default_resolutions[slotIndex];
    }
}
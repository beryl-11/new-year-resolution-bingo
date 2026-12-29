// Imports
import { auth, db } from "./firebase.js";
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Declare all useful elements as variables
const authButton = document.getElementById("auth-button");
const friendsButton = document.getElementById("friends-button");
const bingoBoard = document.querySelector(".bingo-board");
const slots = bingoBoard?.querySelectorAll(".board-slot");
const modeToggle = document.getElementById("edit-save-toggle");

// track site states
let editMode = false;
let uid;
const defaultResolutions = ["", "", "", "", "", "", "", "", "", "", "", "", "BINGO", "", "", "", "", "", "", "", "", "", "", "", ""];
const defaultResolutionStatuses = [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false];
let currUserResolutions = defaultResolutions;
let currUserResolutionStatuses = defaultResolutionStatuses;

// =========== Authentication ===========
const provider = new GoogleAuthProvider();

// check if request to sign in/out
authButton.addEventListener("click", handleAuth);

/** Initializes an empty dataset for the the given {@link uid}. */
async function createDBEntryIfNone() {
    const docRef = doc(db, "users", uid);

    // If try passed, then doc exists and retrieve data. Otherwise, create the new doc.
    try {
        const docSnap = await getDoc(docRef);
        const docData = docSnap.data();
        currUserResolutions = docData.resolutions;
        currUserResolutionStatuses = docData.resolutionStatuses;
        console.log("createDBEntryIfNone set currUserResolutions to", currUserResolutions);
    } catch {
        await setDoc(docRef, {
            resolutions: defaultResolutions,
            resolutionStatuses: defaultResolutionStatuses,
            friends: []
        })
    };
}

/** Handle authentication depending on {@link uid}. If no uid, assume that user is not logged in and sign user in. Otherwise, sign out. */
function handleAuth() {
    if (!uid) {
        // sign in to firebase
        signInWithPopup(auth, provider).then((result) => {
            // This gives you a Google Access Token. You can use it to access the Google API.
            const credential = GoogleAuthProvider.credentialFromResult(result);
            const token = credential.accessToken;
            // The signed-in user info.
            const user = result.user;

            // IdP data available using getAdditionalUserInfo(result)
            // ...

        }).catch((error) => {
            // Handle Errors here.
            const errorCode = error.code;
            const errorMessage = error.message;
            // The email of the user's account used.
            const email = error.customData.email;
            // The AuthCredential type that was used.
            const credential = GoogleAuthProvider.credentialFromError(error);
            console.error(`${errorCode}: ${errorMessage}\nEmail: ${email}\nCredential${credential}`);
            // ...
        });
    } else {
        // sign out from firebase
        updateResolutions();
        
        signOut(auth).catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error(`${errorCode}: ${errorMessage}`);
        })
    }
}

// determine if authentication state changed and act accordingly
onAuthStateChanged(auth, (user) => {
    console.log(slotClickHandlers, slotBlurHandlers);
    if (user) {
        // update uid
        uid = user.uid;
        console.log("signed in as", uid);

        // create new database entry for user if necessary
        createDBEntryIfNone().then(() => {
            console.log("createDB func() successfully executed");

            // change appearance upon success
            authButton.textContent = "Sign Out";
            checkEditMode();
        });


    } else {
        // reset currUserResolutions and statuses
        currUserResolutions = defaultResolutions;
        currUserResolutionStatuses = defaultResolutionStatuses;

        // update uid
        uid = null;
        console.log("signed out!", currUserResolutions);

        // change appearance upon success
        authButton.textContent = "Sign In";
        checkEditMode();
    }
})

// =========== Friends Button ===========
friendsButton.addEventListener("click", showFriendsModal);

// =========== Modes ===========
// handler collection
let slotClickHandlers = [];
let slotBlurHandlers = [];

// check editMode
modeToggle.addEventListener("click", checkEditMode);

/** Checks {@link editMode} and switches to the appropriate mode accordingly. */
function checkEditMode() {
    console.log("in checkEditMode:", slotClickHandlers);
    editMode = modeToggle.checked;
    // console.log(editMode);

    // switch mode based on editMode
    if (editMode) {
        switchToEdit();
    } else {
        switchToDisplay();
    }

}

/** Switch bingo board to display mode. Slots are not editable in this mode. */
function switchToDisplay() {
    // update the resolutions in the database if user is signed in
    updateResolutions();

    slots?.forEach((slot, i) => {
        // set div to not contenteditable
        slot.setAttribute("contenteditable", "false");

        // remove blur event listener from slots
        // console.log(slotBlurHandlers);
        slot.removeEventListener("blur", slotBlurHandlers[i]);

        // add click event handler from slots only if the slot does not already have one
        if (slotClickHandlers.length <= i) {
            console.log("slotClickHandlers is empty!");
            let currSlotClickHandler = slotClickHandler(slot, i);
            slotClickHandlers.push(currSlotClickHandler);
            slot.addEventListener("click", currSlotClickHandler);
        }

        // display text
        slot.textContent = currUserResolutions[i];

        // check if the slot is completed and should be marked green
        if (currUserResolutionStatuses[i]) {
            slot.classList.add("completed");
        }
    })

    // reset slot blur handlers array
    slotBlurHandlers = [];
}

/** Make bingo board to be editable. */
function switchToEdit() {
    slots?.forEach((slot, i) => {
        // in case signed in in edit mode, ensure data is loaded
        slot.textContent = currUserResolutions[i];

        // remove click event listener from slots
        slot.removeEventListener("click", slotClickHandlers[i]);

        // add blur event handler on slots only if the slot does not already have one
        if (slotBlurHandlers.length <= i) {
            let currSlotBlurHandler = handleSlotBlur(slot, i, currUserResolutions);
            slotBlurHandlers.push(currSlotBlurHandler);
            slot.addEventListener("blur", currSlotBlurHandler);
        }

        // set div to contenteditable
        slot.setAttribute("contenteditable", "true");
    })

    // reset the slot handlers array
    slotClickHandlers = [];
}

/** Handle when a slot is clicked. Adds the completed class to the slot.
 * 
 * @param s - the bingo slot that was clicked.
 * @param {number} i - the index of the slot clicked.
 */
function slotClickHandler(s, i) {
    return function () {
        s.classList.toggle("completed");
        currUserResolutionStatuses[i] = s.classList.contains("completed");
    }
}

/** On blur, the corresponding index in {@link currUserResolutions} should be set to the text of the current slot.
 * 
 * @param s - the slot Object
 * @param {number} i - the index of the slot
 */
function handleSlotBlur(s, i) {
    return function () {
        currUserResolutions[i] = s.textContent;
        console.log("blur handler", currUserResolutions);
    }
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
            // console.log("No such document!");
            return defaultResolutions[slotIndex];
        }
    } else {
        return defaultResolutions[slotIndex];
    }
}

async function updateResolutions() {
    if (uid) {
        await updateDoc(doc(db, "users", uid), {
            resolutions: currUserResolutions,
            resolutionStatuses: currUserResolutionStatuses,
        });
    } else { // reset if no uid
        currUserResolutions = defaultResolutions;
        currUserResolutionStatuses = defaultResolutionStatuses;
    }
}

/** Handle click event on friendsButton */
function showFriendsModal() {
    alert("You think you have friends? :P");
}
